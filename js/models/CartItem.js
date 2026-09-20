export class CartItem {
    constructor(product, quantity) {
        this.product = product;
        this.quantity = quantity;
    }

    add() {
        this.quantity += 1;
    }

    reduce() {
        this.quantity -= 1;
    }

}