/*
Activitat 3.8 Clase CuentaBancaria

a. Define titular y saldo inicial en el constructor; valida los datos.
b. Implementa los métodos ingresar, retirar y transferirA(otraCuenta,
importe).
c. Impide importes no positivos y retiradas sin saldo suficiente.
d. Añade un getter resumen y un método toJSON que devuelva únicamente los datos que
quieras serializar.
e. Crea tres cuentas, realiza operaciones y calcula el saldo total utilizando reduce.
f. Serializa las cuentas y reconstruye los objetos mediante un método estático
desdeObjeto.
*/

class CuentaBancaria{
    constructor(titular, saldoInicial=0){
        // a. Validar en el constructor
        if(!titular?.trim()) throw new Error("El titular es obligatorio.");
        if(typeof saldoInicial !== 'number' || saldoInicial < 0) throw new RangeError("El saldo inicial no puede ser negativo.");

        this.titular = titular.trim();
        this.saldo = saldoInicial;
    }

    // b + c. Métodos
    ingresar(importe){
        if(typeof importe !== 'number' || importe <= 0) throw new RangeError("El importe a ingresar debe ser > 0");
        this.saldo += importe;
        return this.saldo;
    }

    retirar(importe){
        if(typeof importe !== 'number' || importe <= 0) throw new RangeError("El importe a retirar debe ser > 0");
        if(importe > this.saldo) throw new RangeError("Saldo insuficiente.");
        this.saldo -= importe;
        return this.saldo;
    }

    transferirA(otraCuenta, importe){
        //instanceof es para comprobar que "otraCuenta" es una instancia de CuentaBancaria, osea que es un objeto creado con la clase CuentaBancaria
        if(!(otraCuenta instanceof CuentaBancaria)) throw new TypeError("La cuenta destino debe ser una CuentaBancaria.");
        if(otraCuenta === this) throw new Error("No puedes transferirte a ti mismo.");// Evitar transferencias a la misma cuenta
        
        // Si retirar falla, no se hace el ingresar -> no se pierde dinero
        this.retirar(importe);
        otraCuenta.ingresar(importe);
    }

    // d. Getter + toJSON
    get resumen(){
        return `${this.titular} - ${this.saldo.toFixed(2)}€`;
    }

    // toJSON = lo que JSON.stringify va a usar para serializar
    // Si no ponemos toJSON, stringify guarda todo this. Con toJSON solo guardamos lo que queremos.
    toJSON(){
        return { titular: this.titular, saldo: this.saldo };
    }

    // f. Reconstruir
    static desdeObjeto(dades){
        return new CuentaBancaria(dades.titular, dades.saldo);
    }
}

// e. Haremos la simulación con tres cuentas + operaciones
const cuenta1 = new CuentaBancaria("Diego", 500);
const cuenta2 = new CuentaBancaria("Maria", 200);
const cuenta3 = new CuentaBancaria("Pau", 0);

cuenta1.ingresar(100); // 600
cuenta2.retirar(50); // 150
cuenta1.transferirA(cuenta3, 200); // cuenta1 400, cuenta3 200

const cuentas = [cuenta1, cuenta2, cuenta3];
console.log(cuentas.map(c => c.resumen));
// ["Diego - 400.00€", "Maria - 150.00€", "Pau - 200.00€"]

// Saldo total con reduce
const saldoTotal = cuentas.reduce((total, cuenta) => total + cuenta.saldo, 0);
console.log("Saldo total:", saldoTotal); // 750

// f. Serializar y reconstruir
const texto = JSON.stringify(cuentas, null, 2);
console.log(texto);
// Solo guarda titular y saldo gracias a toJSON, no guarda métodos

const datos = JSON.parse(texto);
const cuentasRecuperadas = datos.map(d => CuentaBancaria.desdeObjeto(d));
console.log(cuentasRecuperadas[0].resumen); // Diego - 400.00€ -> ya tiene métodos otra vez


// Prueba de errores
try{ cuenta2.retirar(1000); 

}catch(e){ 
    console.log(e.message); // Saldo insuficiente
} 

try{ 
    cuenta1.ingresar(-10); 
}catch(e){ 
    console.log(e.message); // Importe > 0
} 




























