import {ProductType} from '../models/ProductType.js'
import {PRODUCT_URL} from '../config.js'

export async function getAllProuducts() {
    try {
        let response = await axios.get(PRODUCT_URL)
        let content = response.data.content
        return content.map(item => new ProductType(item))
    }
    catch(err) {
        console.log(err)
    }
}