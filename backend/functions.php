<?php

function getPlaces($pdo) {
    $stmt = $pdo->prepare("SELECT id, name, address, cuisine_type, menu_photo 
    FROM places ORDER BY name");
    $stmt->execute();
    $places = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($places);
}

function getPlace($pdo, $id) {
    $stmt = $pdo->prepare("SELECT id, name, address, cuisine_type, menu_photo FROM places WHERE id = :id");
    $stmt->bindParam(':id', $id);
    $stmt->execute();
    
    if ($stmt->rowCount() === 1) {
        $place = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($place);
    } else {
        echo json_encode([
            'status' => false,
            'message' => 'Ресторан не найден'
        ]);
    }
}

function addPlace($pdo) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $data = [
        ':name' => $input['name'],
        ':address' => $input['address'],
        ':cuisine' => $input['cuisine_type'],
        ':photo' => $input['menu_photo']
    ];
    
    $stmt = $pdo->prepare("INSERT INTO places (name, address, cuisine_type, menu_photo) VALUES (:name, :address, :cuisine, :photo)");
    $stmt->execute($data);
    $id = $pdo->lastInsertId();
    
    if (isset($id) && $id > 0) {
        echo json_encode([
            'status' => true,
            'message' => 'Успешно!',
            'place_id' => $id
        ]);
    } else {
        echo json_encode([
            'status' => false,
            'message' => 'Ошибка! Неизвестный запрос'
        ]);
    }
}

function deletePlace($pdo, $id) {
    if (!$id) {
        echo json_encode([
            'status' => false,
            'message' => 'Неизвестный id'
        ]);
        return;
    }
    
    $stmt = $pdo->prepare("DELETE FROM places WHERE id = :id");
    $stmt->bindParam(':id', $id);
    $stmt->execute();
    
    echo json_encode([
        'status' => true, 
        'message' => 'Удаление прошло успешно!'
        ]);
}

function updatePlace($pdo, $data, $id) {
    $stmt = $pdo->prepare("UPDATE places SET name = :name, address = :address, cuisine_type = :cuisine, menu_photo = :photo WHERE id = :id");
    $stmt->execute([
        ':name' => $data['name'],
        ':address' => $data['address'],
        ':cuisine' => $data['cuisine_type'],
        ':photo' => $data['menu_photo'],
        ':id' => $id
    ]);
    
    http_response_code(200);
    echo json_encode([
        'status' => true,
        'message' => 'Редактирование прошло успешно!'
    ]);
}
?>