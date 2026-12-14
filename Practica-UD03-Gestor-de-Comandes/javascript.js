//Pràctica UD03 - Gestor de comandes
/* Construir en consola el núcleo de una aplicación de comandes.
Tiene que estar separado en clases y funciones puras, 
y tiene que poder exportar e importar el estado en JSON.*/


/* Requisits obligatoris
    ● Classe LiniaComanda amb producte, preu i quantitat; mètode subtotal().
    ● Classe Comanda amb id, client, estat i línies; mètodes total(), totalUnitats() i resum().
    ● Mètodes estàtics desDeObjecte per reconstruir totes les instàncies imbricades.
    ● Funció importarComandes(text): parse segur, validació i missatges d’error.
    ● afegirComanda, eliminarComanda i canviarEstat han de retornar arrays nous.
    ● Cerca per client, filtre per estat i ordenació per total sense mutar l’original.
    ● Informe amb facturació total, comanda més cara, nombre de comandes per estat i
    productes venuts.
    ● Exportació final amb JSON.stringify(..., null, 2).
*/


//Model de dades
const textInicialoriginal =
'[{"id":101,"client":"Aina","estat":"pendent","linies":[{"producte":"Teclat","preu":39.95,"quantitat":2}, {"producte":"Ratolí","preu":24.5,"quantitat":1}]},{"id":102,"client":"Biel","estat":"enviada","linies":[{"producte":"Monitor","preu":189.9,"quantitat":1}]}]';


//este es solo para leerlo de mejor forma:
const ligible2 = `[
    {"id":101,"client":"Aina","estat":"pendent","linies":[
                                                {"producte":"Teclat","preu":39.95,"quantitat":2},
                                                {"producte":"Ratolí","preu":24.5,"quantitat":1}
    ]},
    {"id":102,"client":"Biel","estat":"enviada","linies":[
                                                {"producte":"Monitor","preu":189.9,"quantitat":1}
    ]}
]`;


class LiniaComanda{
    
    constructor(producte, preu, quantitat){
        // ? <-- si es null/undefined, no intenta hacer .trim(), devuelve undefined directamente(false)
        // ? <-- según lo que entiendo es que es como un seguro, Es como decir: "Intenta seguir, pero si en algún punto te encuentras null o undefined, párate ahí y devuelve undefined"
        if(!producte?.trim()) throw new Error("El producte es obligatori");//
        if(typeof preu !== 'number' || preu <= 0) throw new RangeError(`El preu ha de ser > 0`);
        
        //Number.isInteger() <-- ¿es un número entero? : Number.isInteger(2);//true | Number.isInteger(2.5);//false->es decimal,no vale | Number.isInteger(2.0);//true-> 2.0 en JS es 2
        if(!Number.isInteger(quantitat) || quantitat <= 0) throw new RangeError('La quantitat ha de ser enter > 0')

        //despues de validar que son los tipos de datos correctos les asignamos a la clase con el constructor usando: this.
        this.producte  = producte.trim(); //this.producte / this.preu / this.quantitat : son propiedades que se guardan dentro de la instancia que creamos
        this.preu      = preu;      //tambien podemos guardar this.preu/quantiat/producte  como una variable:  const preuGuardat = this.preu;
        this.quantitat = quantitat;
    }

    subtotal(){
        return this.preu * this.quantitat; //returna el precio x cantidad
    }

    //crida: llama | Rep: recibe | pla: plano
    // Mètode stàtic: no depen d'una instància, es crida des de la classe.
    // Rep un objecte pla (del JSON.parse) i retorna una instancia nova en LiniaComanda.
    static desDeObjecte(dades){
        return new LiniaComanda(dades.producte, dades.preu, dades.quantitat);
    }

    //este método nos retorna la clase LiniaComanda con todos sus datos inicializados en forma de Objeto, es como si hicieramos .parse()
    toJSON(){
        return {producte: this.producte, preu: this.preu, quantitat: this.quantitat }
    }

}

class Comanda{

    constructor(id, client, estat, linies){

        if(!Number.isInteger(id)) throw new TypeError("L'id ha de ser enter.");
        if(!client?.trim()) throw new Error('El client es obligatori.');
        if(!estat?.trim()) throw new Error(`L'stat es obligatori.`);
        //Array.isArray() <-- pregunta: ¿esto es un array de verdad?: Array.isArray([1,2,3])//true | Array.isArray([])//true,aunque esté vacio | Array.isArray("Teclat")//false | Array.isArray(null/undefined)//false | Array.isArray(123)//false 
        //el typeof no distingue entre un array y un objeto en ambos te dará que es 'object' --> typeof [1, 2]; // "object" -> no te dice que es array  | typeof {}; // "object" -> igual, no los distingue  | Array.isArray({})//false si los distingue
        if(!Array.isArray(linies) || linies.length === 0) throw new Error(`La comanda ha de tenir línies.`);

        this.id     = id;
        this.client = client.trim();
        this.estat  = estat.trim();
        this.linies = linies;

    }


    total(){  //this.linies <-- array objetos
        return this.linies.reduce((acc, linia) => acc + linia.subtotal(), 0); 
    }

    totalUnitats(){ 
        return this.linies.reduce((acc, linia) => acc + linia.quantitat, 0); 
    }

    resum(){
         return `Comanda ${this.id} - ${this.client} (${this.estat}): ${this.total().toFixed(2)}€ - ${this.totalUnitats()} unitats`; 
        }

    static desDeObjecte(dades){
        // Reconstruir las líneas imbricadas
        //'dades' es todo el objeto, 'dades.linies' es el array de objetos que hay dentro de dades
        // 'l' es cada objeto del array, uno a uno en cada vuelta.
        const linies = dades.linies.map(l => LiniaComanda.desDeObjecte(l)); //esta variable almacena el nuevo array que devuelve .map, ya con instancias de LiniaComanda
        //le pasamos el array de objetos y el .map nos devuelve en forma de instancia con todos sus métodos y variables
        
        return new Comanda(dades.id, dades.client, dades.estat, linies);//linies es una instancia de la clase LiniaComanda con todos sus métodos y variables
    }

    toJSON(){ 
        return { id: this.id, client: this.client, estat: this.estat, linies: this.linies }; 
    }

}


// Funció importarComandes(text): parse segur + validació
function importarComandes(text){
    const resultat = { comandes: [], errors: [] }; //objeto con dos arrays vacios dentro
    //resultat.comandes = donde irán las comandes que si se pudieron crear
    //resultat.errors = donde irán los errores de los que fallaron
    let dades; // donde se guardará el resultado del parse. let porque aún no tiene valor

    //convierte el texto a objeto o el texto a array de objetos con JSON.parse()
    //en este caso convertimos el texto en un array de objetos: [{...}, {...}]
    try{ 
        dades = JSON.parse(text); //si el texto esta bien, dades = [{...}, {...}]
    }catch(e){
        resultat.errors.push({ posicio: -1, motiu: "JSON mal format: " + e.message });
        return resultat; 
    }

    //si el parse funcionó, comprobamos que lo que venga sea un array
    if(!Array.isArray(dades)){ //comprueba que 'dades' no sea un array
        resultat.errors.push({ posicio: -1, motiu: "La arrel no és un array" });
        return resultat;
    }

    const idsVistos = new Set(); //objeto 'idsVistos' de la clase new Set() = new Set() es una colección que no admite duplicados(si intentamos meter dos veces el valor, solo guarda 1) y tampoco admite posiciones: idsVistos[0] <- no es valido
    dades.forEach((c, i) => { //primer parámetro 'c' representa a cada valor de 'dades', 2do parámetro es la posición
        
        if(idsVistos.has(c.id)){ //si la instancia 'idsVistos' ya tiene ese mismo nro de id
            resultat.errors.push({ posicio: i, motiu: `id duplicat ${c.id}` }); 
            return; 
        }
        
        try{ //
            const comanda = Comanda.desDeObjecte(c); //convertir el objeto plano 'c' en instancia de 'Comanda'
            //Si 'c' tiene un error (por ejemplo preu: -5, quantitat: 0, sin client...)
            //desDeObjecte lanza un throw y salta directo al catch
            
            idsVistos.add(c.id); //si no petó, guardamos el id en el Set para que no se repita 

            resultat.comandes.push(comanda); //guarmamos la comanda en el array comandes[]
        }catch(e){ 
            resultat.errors.push({ posicio: i, motiu: e.message }); 
        }
    });

    return resultat;
}

//afegirComanda - añadir sin mutar
function afegirComanda(comandes, novaComanda){
    //Comprobamos si ya existe una comanda con ese id
    //.some() devuelve true si "alguna" cummple la condición
    if(comandes.some(c => c.id === novaComanda.id)) throw new Error(`Ja existeix comanda ${novaComanda.id}`);
    
    //devolvemos un array "nuevo" con todo lo de antes + la nueva
    //[...comandes, novaComanda] = copia + añade al final
    return [...comandes, novaComanda];
}

//eliminarComanda - borrar sin mutar
function eliminarComanda(comandes, id){
    //.filter crea un array nuevo con todas "menos" la que tiene ese id
    // c.id !== id = quédate con todas las que "no" sean la que quiero borrar
    return comandes.filter(c => c.id !== id); //solo retorna los que no tengan ese id
}

//canviarEstat - cambiar estado sin mutar
function canviarEstat(comandes, id, nouEstat){
    
    return comandes.map(c => {
        if(c.id !== id) return c; // si no es la que busco, la devuelvo tal cual
        // si SÍ es la que busco, creo una Comanda NUEVA con el mismo id/client/linies pero con el nouEstat
        return new Comanda(c.id, c.client, nouEstat, c.linies);
    });
}
// Cerca, filtre, ordenació - sense mutar
const cercaPerClient = (comandes, text) => comandes.filter(c => c.client.toLowerCase().includes(text.toLowerCase()));
const filtrePerEstat = (comandes, estat) => comandes.filter(c => c.estat === estat);
const ordenaPerTotal = (comandes) => [...comandes].sort((a, b) => b.total() - a.total());

// Informe
function informe(comandes){
    const facturacioTotal = comandes.reduce((acc, c) => acc + c.total(), 0);
    const mesCara = comandes.reduce((max, c) => c.total() > max.total() ? c : max, comandes[0]);
    const perEstat = comandes.reduce((acc, c) => { acc[c.estat] = (acc[c.estat] || 0) + 1; return acc; }, {});
    const productesVenuts = comandes.reduce((acc, c) => acc + c.totalUnitats(), 0);
    return { facturacioTotal, mesCara: mesCara?.resum(), perEstat, productesVenuts };
}


// --- PROVES (Resultats de comprovació del PDF) ---
const { comandes, errors } = importarComandes(textInicialoriginal);
console.log("Errors:", errors);
console.log(comandes[0].resum()); // Comanda 101 - Aina (pendent): 104.40€ - 3 unitats
console.log(comandes[1].resum()); // Comanda 102 - Biel (enviada): 189.90€ - 1 unitats
console.log("Facturació total inicial:", informe(comandes).facturacioTotal.toFixed(2)); // 294.30€

// L'array inicial no canvia després de canviar l'estat
const comandes2 = canviarEstat(comandes, 101, "enviada");
console.log("Original:", comandes[0].estat); // pendent -> no ha canviat
console.log("Nou:", comandes2[0].estat); // enviada

// Exportar i tornar a importar
const textExportat = JSON.stringify(comandes2, null, 2);
console.log(textExportat);
const { comandes: comandesRecuperades } = importarComandes(textExportat);
console.log(comandesRecuperades); // ignorar
console.log("Són instàncies?", comandesRecuperades.every(c => c instanceof Comanda)); // true
console.log("Línies són instàncies?", comandesRecuperades.every(c => c.linies.every(l => l instanceof LiniaComanda))); // true


















