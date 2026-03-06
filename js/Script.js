let title = document.getElementById('title');
let price = document.getElementById('price');
let taxes = document.getElementById('taxes');
let ads = document.getElementById('ads');
let discount = document.getElementById('discount');
let total = document.getElementById('Total');
let count = document.getElementById('count');
let category = document.getElementById('category');
let submit = document.getElementById('submit');

let mood = 'Create';
let tmp;

// 1. Get Total
function getTotal() {
    if (price.value != '') {
        let result = (+price.value + +taxes.value + +ads.value) - +discount.value;
        total.innerHTML = result;
        total.style.background = "#040";
    } else {
        total.innerHTML = "";
        total.style.background = "#a00d02";
    }
}

// 2. Data Persistence
let dataProduct;
if (localStorage.product != null) {
    dataProduct = JSON.parse(localStorage.product);
} else {
    dataProduct = [];
}

// 3. Create / Update Event
submit.onclick = function () {
    let dataObject = {
        title: title.value.toLowerCase(),
        price: price.value,
        taxes: taxes.value,
        ads: ads.value,
        discount: discount.value,
        total: total.innerHTML,
        count: +count.value,
        category: category.value.toLowerCase()
    };

    if (dataObject.title !== '' && dataObject.price !== '' && dataObject.category !== '' && dataObject.count <= 100) {
        if (mood === 'Create') {
            if (dataObject.count > 1) {
                for (let i = 0; i < dataObject.count; i++) {
                    dataProduct.push({ ...dataObject });
                }
            } else {
                dataProduct.push(dataObject);
            }
        } else {
            dataProduct[tmp] = dataObject;
            mood = 'Create';
            submit.innerHTML = "Create";
            count.style.display = 'block';
        }
        clearData();
        localStorage.setItem('product', JSON.stringify(dataProduct));
        showData();
        Swal.fire({ icon: 'success', title: 'Success', showConfirmButton: false, timer: 1200 });
    }
}

// 4. Clear Inputs
function clearData() {
    title.value = '';
    price.value = '';
    taxes.value = '';
    ads.value = '';
    discount.value = '';
    total.innerHTML = '';
    count.value = '';
    category.value = '';
}

// 5. Show Data in Table
function showData() {
    getTotal();
    let table = '';
    for (let i = 0; i < dataProduct.length; i++) {
        table += `
        <tr>
            <td>${i + 1}</td>
            <td>${dataProduct[i].title}</td>
            <td>${dataProduct[i].price}</td>
            <td>${dataProduct[i].taxes}</td>
            <td>${dataProduct[i].ads}</td>
            <td>${dataProduct[i].discount}</td>
            <td>${dataProduct[i].total}</td>
            <td>${dataProduct[i].category}</td>
            <td><button class="btn btn-success" onclick="updateData(${i})">Update</button></td>
            <td><button class="btn delete-bg " onclick="deleteProduct(${i})">Delete</button></td>
        </tr>`;
    }
    document.getElementById("tbody").innerHTML = table;
    let btnDeleteAll = document.getElementById("DeleteAll");
    if (dataProduct.length > 0) {
        btnDeleteAll.innerHTML = `<button class="btn delete-bg fw-bold " onclick="deleteAll()">Delete All (${dataProduct.length})</button>`;
    } else {
        btnDeleteAll.innerHTML = '';
    }
}

// 6. Delete Functions
function deleteProduct(i) {
    dataProduct.splice(i, 1);
    localStorage.product = JSON.stringify(dataProduct);
    showData();
}
function deleteAll() {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete all!'
    }).then((result) => {
        if (result.isConfirmed) {
            // 1. مسح البيانات
            localStorage.clear();
            dataProduct.splice(0);
            
            // 2. إعادة تصفير الحالة (الموود)
            mood = 'Create';
            submit.innerHTML = 'Create';
            count.style.display = 'block';
            
            // 3. تنظيف الخانات وتحديث الجدول
            clearData();
            showData();
            
            Swal.fire('Deleted!', 'All products have been deleted.', 'success');
        }
    })
}

// 7. Update Logic
function updateData(i) {
    title.value = dataProduct[i].title;
    price.value = dataProduct[i].price;
    discount.value = dataProduct[i].discount;
    taxes.value = dataProduct[i].taxes;
    ads.value = dataProduct[i].ads;
    getTotal();
    count.style.display = 'none';
    submit.innerHTML = 'Update';
    mood = 'Update';
    category.value = dataProduct[i].category;
    tmp = i;
    scroll({ top: 0, behavior: "smooth" });
    title.focus();
}

// 8. Search Logic
let searchMood = 'title';
function getSearchMood(id) {
    let search = document.getElementById('search');
    searchMood = (id == 'search-title') ? 'Title' : 'Category';
    search.placeholder = 'Search By ' + searchMood;
    search.focus();
    search.value = '';
    showData();
}
function searchData(value) {
    let table = '';
    for (let i = 0; i < dataProduct.length; i++) {
        let match = (searchMood == 'Title') ? 
            dataProduct[i].title.includes(value.toLowerCase()) : 
            dataProduct[i].category.includes(value.toLowerCase());
        if (match) {
            table += `<tr>
                <td>${i+1}</td>
                <td>${dataProduct[i].title}</td>
                <td>${dataProduct[i].price}</td>
                <td>${dataProduct[i].taxes}</td>
                <td>${dataProduct[i].ads}</td>
                <td>${dataProduct[i].discount}</td>
                <td>${dataProduct[i].total}</td>
                <td>${dataProduct[i].category}</td>
                <td><button class="btn btn-success" onclick="updateData(${i})">Update</button></td>
                <td><button class="btn delete-bg" onclick="deleteProduct(${i})">Delete</button></td>
            </tr>`;
        }
    }
    document.getElementById("tbody").innerHTML = table;
}

// 9. DOWNLOAD PDF (Fixed Colors & Bold)
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(46, 64, 83); // الكحلي الغامق
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.text("The Company Product List", pageWidth / 2, 20, { align: 'center' });

    const rows = dataProduct.map((item, index) => [
        index + 1, item.title, item.price, item.taxes, item.ads, item.discount, item.total, item.category
    ]);

    doc.autoTable({
        startY: 30,
        head: [['ID', 'Title', 'Price', 'Taxes', 'Ads', 'Discount', 'Total', 'Category']],
        body: rows,
        headStyles: {
            fillColor: [44, 62, 80], // اللون الكحلي القديم
            textColor: [255, 255, 255],
            halign: 'center',
            fontStyle: 'bold'
        },
        bodyStyles: {
            halign: 'center',
            fontStyle: 'bold', // جعل الكلام Bold
            textColor: [0, 0, 0]
        },
        theme: 'grid'
    });

    doc.save('Product_Inventory.pdf');
}

// 10. DOWNLOAD EXCEL (Fixed Colors & Alignment)
async function downloadExcel() {
    if (typeof ExcelJS === 'undefined') {
        alert("تأكد من وجود المكتبات في ملف HTML!");
        return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Products Report');
    const thinBorder = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };

    // 1. العنوان الرئيسي (كحلي + Bold + توسيط)
    worksheet.mergeCells('B1:I1'); 
    const mainHeader = worksheet.getCell('B1');
    mainHeader.value = 'PRODUCT INVENTORY SUMMARY';
    mainHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2C3E50' } };
    mainHeader.font = { bold: true, size: 18, color: { argb: 'FFFFFFFF' } };
    mainHeader.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(1).height = 40;

    // 2. رؤوس الأعمدة (توسيط + Bold)
    const headerRow = worksheet.addRow(['', 'ID', 'PRODUCT TITLE', 'PRICE', 'TAXES', 'ADS', 'DISCOUNT', 'TOTAL', 'CATEGORY']);
    headerRow.height = 30;
    headerRow.eachCell((cell, colNumber) => {
        if (colNumber > 1) {
            cell.font = { bold: true, size: 13 };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD5D8DC' } };
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.border = thinBorder;
        }
    });

    // 3. إضافة البيانات (Bold + توسيط)
    dataProduct.forEach((item, index) => {
        const row = worksheet.addRow([
            '', 
            index + 1, 
            item.title.toUpperCase(), 
            +item.price, 
            +item.taxes, 
            +item.ads, 
            +item.discount, 
            +item.total, 
            item.category.toUpperCase()
        ]);
        row.height = 25;
        row.eachCell((cell, colNumber) => {
            if (colNumber > 1) {
                cell.font = { bold: true, size: 12 };
                cell.alignment = { horizontal: 'center', vertical: 'middle' };
                cell.border = thinBorder;
            }
        });
    });

    // 4. إضافة إجمالي الإيرادات (Grand Total) في آخر صف
    const lastRowIndex = worksheet.rowCount + 1;
    worksheet.mergeCells(`B${lastRowIndex}:G${lastRowIndex}`);
    const labelCell = worksheet.getCell(`B${lastRowIndex}`);
    labelCell.value = "GRAND TOTAL REVENUE";
    labelCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC0392B' } }; // لون أحمر غامق للإجمالي
    labelCell.alignment = { horizontal: 'center', vertical: 'middle' };
    labelCell.border = thinBorder;

    const totalCell = worksheet.getCell(`H${lastRowIndex}`);
    // حساب مجموع عمود الـ Total تلقائياً
    totalCell.value = { formula: `SUM(H3:H${lastRowIndex - 1})` };
    totalCell.font = { bold: true, size: 14 };
    totalCell.alignment = { horizontal: 'center', vertical: 'middle' };
    totalCell.border = thinBorder;
    
    worksheet.getCell(`I${lastRowIndex}`).border = thinBorder; // تقفيل الجدول

    // 5. ضبط عرض الأعمدة
    worksheet.getColumn(1).width = 5; // عمود فاضي للتنسيق
    for(let i=2; i<=9; i++) { worksheet.getColumn(i).width = 20; }

    // 6. التحميل
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), 'Inventory_Summary_With_Total.xlsx');
}

showData();