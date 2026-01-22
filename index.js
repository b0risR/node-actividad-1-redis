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

// Endpoint para SET con opciones 
app.post("/set", async (req, res) => { 
    const { key, value, options } = req.body; 
    
    try{ 
        await client.set(key, value, options); 
        res. send(`La clave "${key}" se guardó con el valor "${value}".`); 
    } catch (err) { 
        res.status(400).send(`Error al guardar la clave: ${err . message}`); 
    } 
}); 
 
// Endpoint para GET
app.get("/get/:key", async (req, res) => { 
    const { key } = req.params; 
 
    try {   
        const value = await client.get(key); 
        if (value != null) { 
            res.send(`Valor de la clave "${key} " : ${value}`); 
        } else { 
            res.send(`La clave "${key}": no existe o es nula.`); 
        } 
    } catch (err) { 
        res.status(400).send(`Error al obtener la clave: ${err.message}`); 
    } 
}); 

// Endpoint para eliminar una clave 
app.delete ("/delete/:key", async (req, res) => { 
    const { key } = req.params; 
 
    try { 
        const result = await client.del(key); 
 
        if (result  != 0) { 
            res.send(`La clave "${key}" fue eliminada exitosamente.`); 
        } else { 
            res.send(`La clave "${key}" no existe.`) ; 
        } 
    } catch (err) { 
        res.status(400).send(`Error al eliminar la clave: ${err. message} ` ) ; 
    } 
}); 

// Iniciar el servidor
app.listen(PORT, () => { 
    console.log(`Escuchando en el puerto ${PORT}`); 
}) 