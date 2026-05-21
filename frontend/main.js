async function loadPlaces() {
    try {
        const response = await fetch('http://api.back.ru/places');
        const places = await response.json();
        
        const container = document.getElementById('places-list');
        container.innerHTML = '';
        
        places.forEach(place => {
            let photoHtml = '';
            if (place.menu_photo && place.menu_photo !== '') {
                photoHtml = `<a href="${place.menu_photo}" target="_blank" class="btn btn-sm btn-outline-secondary mt-2">Посмотреть меню</a>`;
            }
            
            container.innerHTML += `
                <div class="col-md-4 mb-4">
                    <div class="card">
                        <div class="card-body">
                            <h5>${place.name}</h5>
                            <p>${place.address}</p>
                            <p>${place.cuisine_type}</p>
                            ${photoHtml}
                            <div class="mt-3">
                                <button onclick="viewPlace(${place.id})" class="btn btn-sm btn-success me-2">Просмотр</button>
                                <button onclick="editPlace(${place.id})" class="btn btn-sm btn-info me-2">Изменить</button>
                                <button onclick="deletePlace(${place.id})" class="btn btn-sm btn-danger">Удалить</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error('Ошибка:', error);
        document.getElementById('places-list').innerHTML = '<div class="col-12">Ошибка: ' + error.message + '</div>';
    }
}

async function viewPlace(id) {
    try {
        const response = await fetch(`http://api.back.ru/places/${id}`);
        const place = await response.json();
        
        alert(`Просмотр ресторана\n\nНазвание: ${place.name}\nАдрес: ${place.address}\nТип кухни: ${place.cuisine_type}\nСсылка на меню: ${place.menu_photo || 'не указана'}`);
    } catch (error) {
        alert('Ошибка загрузки');
    }
}

async function deletePlace(id) {
    if (!confirm('Удалить ресторан?')) return;
    await fetch(`http://api.back.ru/places/${id}`, { method: 'DELETE' });
    loadPlaces();
}

async function editPlace(id) {
    const response = await fetch(`http://api.back.ru/places/${id}`);
    const place = await response.json();
    
    document.getElementById('name').value = place.name;
    document.getElementById('address').value = place.address;
    document.getElementById('cuisine_type').value = place.cuisine_type;
    document.getElementById('menu_photo').value = place.menu_photo || '';
    
    document.getElementById('submitBtn').innerHTML = 'Обновить';
    currentEditId = id;
}

let currentEditId = null;

document.getElementById('placeForm').onsubmit = async (e) => {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('name').value,
        address: document.getElementById('address').value,
        cuisine_type: document.getElementById('cuisine_type').value,
        menu_photo: document.getElementById('menu_photo').value
    };
    
    let url = 'http://api.back.ru/places';
    let method = 'POST';
    
    if (currentEditId) {
        url = `http://api.back.ru/places/${currentEditId}`;
        method = 'PATCH';
    }
    
    const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    
    const result = await response.json();
    
    if (result.status) {
        currentEditId = null;
        document.getElementById('placeForm').reset();
        document.getElementById('submitBtn').innerHTML = 'Создать';
        loadPlaces();
    } else {
        alert('Ошибка');
    }
};

loadPlaces();