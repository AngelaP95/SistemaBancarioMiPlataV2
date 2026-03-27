// Movimiento
function Movimiento() {
    this.id = 0;
    this.fecha = new Date();
    this.descripcion = "";
    this.monto = 0.0;
    this.saldoPosterior = 0.0;
    this.tipo = ""; // "ingreso" o "egreso"
}  

// Método para mostrar la información del movimiento
Movimiento.prototype.mostrarInfo = function() {
    console.log("ID: " + this.id);
    console.log("Fecha: " + this.fecha);
    console.log("Descripción: " + this.descripcion);
    console.log("Monto: " + this.monto);
    console.log("Saldo posterior: " + this.saldoPosterior);
    console.log("Tipo: " + this.tipo);
};

// Método para calcular el saldo posterior después de un movimiento
Movimiento.prototype.calcularSaldoPosterior = function(saldoAnterior) {
    if (this.tipo === "ingreso") {
        this.saldoPosterior = saldoAnterior + this.monto;
    } else {
        this.saldoPosterior = saldoAnterior - this.monto;
    }
};
    