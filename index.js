import express from "express"; 
import { createClient } from "redis"; 
import responseTime from "response-time"; 
  
const app = express(); 
const PORT = 3000; 
 
// configuración de Redis 
const client = createClient() ; 
 
client.on("error", (err) => console.log("Redis Client Error", err)); 
  
await client.connect(); 
 
// Middleware para parsear JSON en el body de las solicitudes 
app.use(express.json()); 
 
// Middleware para mostrar en los headers el tiempo de respuesta de la solicitud 
app.use(responseTime()); 

// Endpoint para SET
app.post("/usuarios", async (req, res) => { 
    const { id, nombre, correo } = req.body; 
    
    try{ 
        await client.mSet({ [id]: `{ nombre: ${nombre}, correo: ${correo} }` });
        res.send(`El usuario con ID "${id}" se guardó con el nombre "${nombre}" y correo "${correo}".`); 
    } catch (err) { 
        res.status(400).send(`Error al guardar el usuario: ${err.message}`); 
    } 
});

// Endpoint para GET
app.get("/usuarios/:id", async (req, res) => { 
    const { id } = req.params; 

    try {   
        const value = await client.get(id); 
        if (value != null) { 
            res.send(`Datos del usuario "${id}" : ${value}`); 
        } else { 
            res.send(`El usuario con ID "${id}": no existe o es nulo.`); 
        } 
    } catch (err) { 
        res.status(400).send(`Error al obtener el usuario: ${err.message}`); 
    } 
});

// Endpoint para PUT
app.put("/usuarios/:id", async (req, res) => { 
    const { id } = req.params; 
    const { nombre, correo } = req.body; 
    
    try{ 
        await client.mSet({ [id]: `{ nombre: ${nombre}, correo: ${correo} }` });
        res.send(`El usuario con ID "${id}" se actualizó con el nombre "${nombre}" y correo "${correo}".`); 
    } catch (err) { 
        res.status(400).send(`Error al actualizar el usuario: ${err.message}`); 
    } 
});

// Endpoint para eliminar un usuario
app.delete("/usuarios/:id", async (req, res) => { 
    const { id } = req.params; 

    try { 
        const result = await client.del(id); 
 
        if (result  != 0) { 
            res.send(`El usuario con ID "${id}" fue eliminado exitosamente.`); 
        } else { 
            res.send(`El usuario con ID "${id}" no existe.`) ; 
        } 
    } catch (err) { 
        res.status(400).send(`Error al eliminar el usuario: ${err.message} ` ) ; 
    } 
}); 

// Iniciar el servidor
app.listen(PORT, () => { 
    console.log(`Escuchando en el puerto ${PORT}`); 
}) 