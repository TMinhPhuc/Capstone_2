const productService = new ProductService();
let productList = [];

const fetchProducts = async () => {
    try {
        const response = await productService.getAllProducts();
        productList = response.data.content || response.data;
        renderTable(productList);
    } catch (error) {
        console.log("Lỗi tải dữ liệu:", error);
    }
};

const renderTable = (data) => {
    let contentHTML = '';
    data.forEach((item) => {
        contentHTML += `
            <tr>
                <td class="text-center">${item.id}</td>
                <td class="fw-bold">${item.name}</td>
                <td class="text-center">
                    <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null; this.src='https://picsum.photos/70';" style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px;">
                </td>
                <td class="text-danger fw-bold text-end">${Number(item.price).toLocaleString()} đ</td>
                <td>${item.description || item.desc || ''}</td>
                <td class="text-center">
                    <button class="btn btn-warning btn-sm" onclick="editProduct('${item.id}')" data-bs-toggle="modal" data-bs-target="#productModal">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${item.id}')">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    document.getElementById('tbodyProduct').innerHTML = contentHTML;
};

const addProduct = async () => {
    if (!validateForm()) return;

    const name = document.getElementById('productName').value;
    const price = Number(document.getElementById('productPrice').value); 
    const image = document.getElementById('productImage').value;
    const description = document.getElementById('productDesc').value;

    const newProduct = new Product("", name, price, image, description);
    
    delete newProduct.id; 

    try {
        await productService.addProduct(newProduct);
        alert('Thêm sản phẩm thành công!');
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        fetchProducts(); 
    } catch (error) {
        const errorMsg = error.response?.data?.content || error.response?.data?.message || 'Lỗi dữ liệu!';
        console.log("Lỗi Thêm:", error.response?.data);
        alert('Thêm thất bại: ' + errorMsg);
    }
};

const deleteProduct = async (id) => {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
        try {
            await productService.deleteProduct(id);
            alert('Xóa thành công!');
            fetchProducts();
        } catch (error) {
            const errorMsg = error.response?.data?.content || 'Lỗi không xác định';
            console.log("Lỗi Xóa: ", error.response?.data || error);
            alert('Xóa thất bại: ' + errorMsg);
        }
    }
};

const editProduct = async (id) => {
    resetFormError();
    document.getElementById('btnSave').classList.add('d-none');
    document.getElementById('btnUpdate').classList.remove('d-none');
    document.getElementById('productModalLabel').innerHTML = "Cập Nhật Sản Phẩm";

    try {
        const response = await productService.getProductById(id);
        const sp = response.data.content || response.data;

        document.getElementById('productId').value = sp.id;
        document.getElementById('productName').value = sp.name;
        document.getElementById('productPrice').value = sp.price;
        document.getElementById('productImage').value = sp.image;
        document.getElementById('productDesc').value = sp.description || sp.desc || '';
    } catch (error) {
        console.log(error);
    }
};

const updateProduct = async () => {
    if (!validateForm()) return;

    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value;
    const price = Number(document.getElementById('productPrice').value); // Ép kiểu Số
    const image = document.getElementById('productImage').value;
    const description = document.getElementById('productDesc').value;

    const updatedData = new Product(id, name, price, image, description);

    try {
        await productService.updateProduct(updatedData);
        alert('Cập nhật thành công!');
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        fetchProducts();
    } catch (error) {
        const errorMsg = error.response?.data?.content || error.response?.data?.message || 'Lỗi dữ liệu!';
        console.log("Lỗi Cập Nhật:", error.response?.data);
        alert('Cập nhật thất bại: ' + errorMsg);
    }
};

const validateForm = () => {
    let isValid = true;
    const name = document.getElementById('productName').value.trim();
    const price = document.getElementById('productPrice').value.trim();

    if (name === '') {
        document.getElementById('tbName').innerText = 'Tên sản phẩm không được để trống';
        isValid = false;
    } else {
        document.getElementById('tbName').innerText = '';
    }

    if (price === '' || isNaN(price) || Number(price) <= 0) {
        document.getElementById('tbPrice').innerText = 'Giá phải là số và lớn hơn 0';
        isValid = false;
    } else {
        document.getElementById('tbPrice').innerText = '';
    }

    return isValid;
};

const searchProduct = () => {
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    const filteredData = productList.filter((item) => 
        item.name.toLowerCase().includes(keyword)
    );
    renderTable(filteredData);
};

const sortProduct = () => {
    const sortVal = document.getElementById('sortSelect').value;
    let sortedData = [...productList]; 
    
    if (sortVal === 'asc') {
        sortedData.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortVal === 'desc') {
        sortedData.sort((a, b) => Number(b.price) - Number(a.price)); 
    }
    
    renderTable(sortedData);
};

const resetForm = () => {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = ''; 
    document.getElementById('btnSave').classList.remove('d-none');
    document.getElementById('btnUpdate').classList.add('d-none');
    document.getElementById('productModalLabel').innerHTML = "Thêm Mới Sản Phẩm";
    resetFormError();
};

const resetFormError = () => {
    document.getElementById('tbName').innerText = '';
    document.getElementById('tbPrice').innerText = '';
    document.getElementById('tbImage').innerText = '';
    document.getElementById('tbDesc').innerText = '';
};

window.onload = () => {
    fetchProducts();
};