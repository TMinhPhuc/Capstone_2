import {getAllProuducts} from '../services/productService.js'
import { CartItem } from './../models/CartItem.js';

let products = []
let productList = document.querySelector("#productList");
let cartBtn = document.querySelector("#cartBtn");
let cartModal = document.querySelector("#cartModal");
let closeCart = document.getElementById('closeCart');
let totalPrice = document.querySelector("#totalPrice");
let checkoutBtn = document.querySelector(".btn-checkout");
let addToCartBtns = []

async function reloadProducts() {
    try {
        products = await getAllProuducts();
        renderProduct(products);
        resetCartCount();
    }
    catch(err) {
        console.log(err)
    }
}

function renderProduct() {
    let html = products.map(product => {
        let {image, name, shortDescription, sizes, quantity, price, id , alias} = product;
        return `<div class="product-card">
                <img src="${image}" alt="${alias}">
                <h3>${name}</h3>
                <p class="desc">${shortDescription}</p>
                <p>Kích thước có sẵn: ${sizes.join(', ')}</p>
                <p>Kho: ${quantity}</p>
                <p class="price">Giá: $${price}</p>
                <button class="add-to-cart-btn" data-id="${id}">Thêm vào giỏ</button>
            </div>`;
    });
    productList.innerHTML = html.join("");
    addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', () => addToCart(btn.getAttribute("data-id")));
    });
}

checkoutBtn.addEventListener('click', () => {
    let cartItems = [];
    setLocalCartItems(cartItems);
    reloadCart();
});

cartBtn.addEventListener('click', () => {
    cartModal.classList.add("show");
    reloadCart();
});

closeCart.addEventListener('click', () => {
    cartModal.classList.remove("show");
});

window.addEventListener('click', (event) => {
    if (event.target === cartModal) {
        cartModal.classList.remove('show');
    }
});

function reloadCart() {
    let cartItems = getLocalCartItems();
    renderCart(cartItems);
    configCartItem();
    resetCartCount();
}

function renderCart(cartItems) {
    let total = 0;
    let html = cartItems.map(cartItem => {
        let { image, name, price, id } = cartItem.product;
        total += price * cartItem.quantity;
        return `<tr class="cart-item" product-id=${id}>
            <td><img src="${image}" width="50"></td>
            <td>${name}</td>
            <td>$${price}</td>
            <td>
                <button class="qty-btn btn-minus" id="reduce-cart-item-btn" product-id=${id}>-</button>
                <span class="cart-quantity" product-id=${id}>${cartItem.quantity}</span>
                <button class="qty-btn btn-plus" id="plus-cart-item-btn" product-id=${id}>+</button>
            </td>
            <td class="cart-price">$${price * cartItem.quantity}</td>
            <td><button class="btn-remove cart-remove">Xóa</button></td>
        </tr>`;
    })
    let cartList = document.querySelector("#cart-tbody");
    cartList.innerHTML = html.join("")
    totalPrice.innerText = String(total);
}

function configCartItem() {
    let cartItems = document.querySelectorAll(".cart-item");
    cartItems.forEach(cartItem => {
        let id = cartItem.getAttribute("product-id");
        let reduceBtn = cartItem.querySelector(".qty-btn.btn-minus");
        let cartQuantity = cartItem.querySelector(".cart-quantity");
        let plusBtn = cartItem.querySelector(".qty-btn.btn-plus");
        let deleteBtn = cartItem.querySelector(".cart-remove");
        reduceBtn.addEventListener('click',() => reduceCartItem(id));
        plusBtn.addEventListener('click', () => plusCartItem(id));
        deleteBtn.addEventListener('click', () => deleteCartItem(id));
    })
}

function getLocalCartItems() {
    let cartItemsStr = localStorage.getItem("cartItems");
    let cartItemsJson = JSON.parse(cartItemsStr);
    let cartItems = cartItemsJson.map(cartItemJson => new CartItem(cartItemJson.product, cartItemJson.quantity));
    return cartItems;
}

function setLocalCartItems(cartItems) {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    resetCartCount()
}

function reduceCartItem(id) {
    let cartItemDOMs = Array.from(document.querySelectorAll(".cart-item"));
    let cartItemDOM = cartItemDOMs.find(cartItemDOM => cartItemDOM.getAttribute("product-id") == id);
    let cartItems = getLocalCartItems();
    let index = cartItems.findIndex(cartItem => cartItem.product.id == id);
    cartItems[index].reduce();
    if(cartItems[index].quantity == 0) {
        cartItems.splice(index, 1);
    }
    setLocalCartItems(cartItems);
    reloadCart();
}

function plusCartItem(id) {
    let cartItemDOMs = Array.from(document.querySelectorAll(".cart-item"));
    let cartItemDOM = cartItemDOMs.find(cartItemDOM => cartItemDOM.getAttribute("product-id") == id);
    let cartItems = getLocalCartItems();
    let index = cartItems.findIndex(cartItem => cartItem.product.id == id);
    cartItems[index].add();
    setLocalCartItems(cartItems);
    reloadCart();
}

function deleteCartItem(id) {
    let cartItems = getLocalCartItems();
    let index = cartItems.findIndex(cartItem => cartItem.product.id == id);
    cartItems.splice(index, 1);
    setLocalCartItems(cartItems);
    reloadCart();
}

function setTotalPrice() {
    let cartItems = getLocalCartItems();
    let total = 0;
    cartItems.forEach(cartItem => {
        total += cartItem.product.price * cartItem.quantity;
    })
    totalPrice.innerText = total.toString();
}

function updateCartQuantity(id, action) {
    let quantityDOMs = document.querySelectorAll(".cart-quantity");
    let quantityDOM = Array.from(quantityDOMs).find(quantityDOM => quantityDOM.getAttribute("product-id") == id);
    let currentValue = parseInt(quantityDOM.innerText);
    console.log(quantityDOM);
    console.log(currentValue);
    if (action == "plus") {
        quantityDOM.innerText = (currentValue + 1).toString();
    }
    else {
        if ((currentValue - 1) == 0) {
            quantityDOM.remove();
        }
        quantityDOM.innerText = (currentValue - 1).toString();
    }
}

function addToCart(id) {
    let product = products.find(product => product.id == id);
    let localCartItems = localStorage.getItem("cartItems");
    let localCartItemsJson = JSON.parse(localCartItems);
    if (localCartItemsJson) {
        let cartItems = localCartItemsJson.map(cartItemJson => new CartItem(cartItemJson.product, cartItemJson.quantity))
        let index = cartItems.findIndex( cartItem => cartItem.product.id == id );
        if (index != -1) {
            cartItems[index].add();
        }
        else {
            cartItems.push(new CartItem(product, 1));
        }
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }
    else {
        let arr = [];
        arr.push(new CartItem(product, 1));
        localStorage.setItem( 'cartItems', JSON.stringify(arr) );
    }
    resetCartCount()
}

function resetCartCount() {
    let countIcon = document.querySelector("#cartCount");
    let cartItems = getLocalCartItems();
    countIcon.innerText = cartItems.length.toString();
}

reloadProducts();