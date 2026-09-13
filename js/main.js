const API_URL = 'https://apistore.cybersoft.edu.vn/api/Product'; 

let productList = [];

const fetchProducts = async () => {
    try {
        const response = await axios.get(API_URL);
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
                <td class="text-center"><img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70'" style="width: 70px; height: 70px; object-fit: cover;"></td>
                <td class="text-danger fw-bold text-end">${Number(item.price).toLocaleString()} đ</td>
                <!-- Sử dụng description theo chuẩn BE Cybersoft -->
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

    const newProduct = {
        name: document.getElementById('productName').value,
        price: document.getElementById('productPrice').value,
        image: document.getElementById('productImage').value,
        description: document.getElementById('productDesc').value 
    };

    try {
        await axios.post(API_URL, newProduct);
        alert('Thêm sản phẩm thành công!');
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        fetchProducts(); 
    } catch (error) {
        console.log(error);
        alert('Có lỗi xảy ra khi thêm sản phẩm!');
    }
};


const deleteProduct = async (id) => {
    if (confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
        try {
            await axios.delete(`${API_URL}/${id}`);
            alert('Xóa thành công!');
            fetchProducts();
        } catch (error) {
            console.log("lỗi : ", error.response?.data || error);
            alert('Có lỗi xảy ra khi xóa!');
        }
    }
};

const editProduct = async (id) => {
    resetFormError();
    document.getElementById('btnSave').classList.add('d-none');
    document.getElementById('btnUpdate').classList.remove('d-none');
    document.getElementById('productModalLabel').innerHTML = "Cập Nhật Sản Phẩm";

    try {
        const response = await axios.get(`${API_URL}/getbyid?id=${id}`);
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
    const updatedData = {
        id: id, 
        name: document.getElementById('productName').value,
        price: document.getElementById('productPrice').value,
        image: document.getElementById('productImage').value,
        description: document.getElementById('productDesc').value
    };

    try {
        await axios.put(`${API_URL}/updateProduct`, updatedData); 

        alert('Cập nhật thành công!');
        bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
        fetchProducts();
    } catch (error) {
        console.log(error);
        alert('Cập nhật thất bại!');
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

// tìm kiếm
const searchProduct = () => {
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    const filteredData = productList.filter((item) => 
        item.name.toLowerCase().includes(keyword)
    );
    renderTable(filteredData);
};

// sắp xếp giá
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

// reset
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