
class ProductService {
    constructor() {
        this.API_URL = 'https://apistore.cybersoft.edu.vn/api/Product';
    }

    getAllProducts() {
        return axios.get(this.API_URL);
    }

    getProductById(id) {
        return axios.get(`${this.API_URL}/getbyid?id=${id}`);
    }

    addProduct(product) {
        return axios.post(this.API_URL, product);
    }

    updateProduct(product) {
        return axios.put(`${this.API_URL}/updateProduct`, product);
    }

    deleteProduct(id) {
        return axios.delete(`${this.API_URL}/${id}`);
    }
}