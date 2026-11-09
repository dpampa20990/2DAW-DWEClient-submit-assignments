/* 
Activitat 3.7 JSON - Importación segura

Crea una función importarProductos(textJSON) que devuelva un objeto
{ productos, errores }.
El programa no debe interrumpirse si el texto es incorrecto.

a. Captura los errores de sintaxis mediante try/catch.
b. Comprueba que el elemento raíz sea un array.
c. Valida cada registro: id entero y único, nombre no vacío, precio > 0 y stock entero ≥ 0.
d. Convierte los registros válidos en instancias de Producto.
e. Añade a errores la posición y el motivo por el que se ha descartado cada registro.
f. Prueba la función con JSON mal formado, un elemento raíz que no sea un array,
identificadores duplicados y valores límite.
*/


class producte1{
    constructor(id, nom, preu, estoc=0){
        if(!Number.isInteger(id)) throw new TypeError("L'id ha de ser un valor enter.");
        if(!nom?.trim()) throw new Error("El nom es obligatori.");
        if(preu <= 0 || estoc < 0) throw new RangeError("Valors de preu o estoc incorrectes");

        this.id = id;
        this.nom = nom.trim();
        this.preu = preu;
        this.estoc = estoc;
    }
    
    get etiqueta(){ return `${this.nom} - ${this.preu.toFixed(2)}€ - Estoc: ${this.estoc}`; }

    // Método estático para crear una instancia de producte1 a partir de un objeto de datos que le pasamos como parametro
    static desDeProducte(dades){ //dades: es un objeto que contiene las propiedades id, nom, preu y estoc
        return new producte1(dades.id, dades.nom, dades.preu, dades.estoc);
    }

}

// Devuelve un error en texto o null si es válido
function validarRegistro(p, idsVistos){
    if(p == null || typeof p !== 'object') return "No es un objeto";
    if(!Number.isInteger(p.id)) return "id no es entero";
    if(idsVistos.has(p.id)) return `id duplicado ${p.id}`;
    if(typeof p.nom !== 'string' || p.nom.trim() === "") return "nom vacío o no es string";
    if(typeof p.preu !== 'number' || p.preu <= 0) return "preu debe ser número > 0";
    if(!Number.isInteger(p.estoc) || p.estoc < 0) return "estoc debe ser entero >= 0";
    return null; // válido
}

function importarProductos(textJSON){
    const resultado = { productos: [], errores: [] };

    // a. Captura error de sintaxis
    let dades;
    try{
        dades = JSON.parse(textJSON);
    }catch(error){
        resultado.errores.push({ posicion: -1, motivo: "JSON mal formado: " + error.message });
        return resultado; // no peta el programa, devolvemos vacío + error
    }

    // b. Raíz tiene que ser array
    if(!Array.isArray(dades)){
        resultado.errores.push({ posicion: -1, motivo: "La raíz no es un array, es " + typeof dades });
        return resultado;
    }

    // c + d + e. Validar cada registro
    const idsVistos = new Set(); //el Set() por defecto es vacio, ni null ni undefined, y no tiene duplicados. Si ya existe el id, no lo añadirá.
    dades.forEach((p, i) => {
        const motivo = validarRegistro(p, idsVistos);
        if(motivo){ //si no es null, es que hay un error
            resultado.errores.push({ posicion: i, motivo }); // e. posición + motivo
        } else { // válido ya que retorno un null, entonces lo añadimos a productos y marcamos el id como visto
            idsVistos.add(p.id); //como todo el objeto de esa posición es válido, añadimos el id al Set() para que no se repita en el futuro

            // d. Convertir a instancia
            // Creamos una instancia de producte1 a partir del objeto p y lo añadimos al array productos
            //solo se añade al array productos si cumple con lo solicitado en el ejercico, si no, se añade a errores
            resultado.productos.push(producte1.desDeProducte(p));
        }
    });

    return resultado;
}

// f. hacemos las Pruebas

// JSON mal formado
console.log("--- 1. Mal formado ---");
console.log(importarProductos('{"id": 1, nom: }'));

// Raíz no es array, por ejemplo el JSON es un objeto
console.log("--- 2. Raíz no es array ---");
console.log(importarProductos('{"id":1,"nom":"Teclat","preu":10,"estoc":5}'));

// Duplicados y valores límite
console.log("--- 3. Duplicados + límites ---");
const test = JSON.stringify([
    { id: 1, nom: "Teclat", preu: 29.99, estoc: 10 }, // válido
    { id: 1, nom: "Monitor", preu: 99, estoc: 5 }, // duplicado
    { id: 2, nom: "   ", preu: 20, estoc: 1 }, // nom vacío
    { id: 3, nom: "CPU", preu: 0, estoc: 1 }, // preu = 0, límite -> inválido
    { id: 4, nom: "Ratolí", preu: 15, estoc: 0 }, // válido, estoc 0 es límite permitido
    { id: 5.5, nom: "Webcam", preu: 30, estoc: 2 }, // id no entero
    { id: 6, nom: "Cable", preu: 5, estoc: -1 } // estoc negativo
]);
const res = importarProductos(test); //devuelve dos arrays uno llamado "productos" y otro llamado "errores"
console.log("Productos:", res.productos.map(p => p.etiqueta)); //accedemos al array "productos" y a cada elemento llamamos al método etiqueta del constructor para mostrarlo en texto
console.log("Errores:", res.errores); //accedemos al array "errores" y mostramos el contenido de cada elemento, que es un objeto con posición y motivo




