
const [,, method, resource, ...params] = process.argv;

const API_BASE_URL = 'https://fakestoreapi.com';

async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    }
    catch(err) {
        console.error('Error en la peticion:', err.message);
    }
}

async function getAllProducts() {
    console.log('Obteniendo todos los productos...');

    const products = await fetchAPI('/products');
    console.log('Productos obtenidos:');
    console.log(JSON.stringify(products, null, 2));
}

async function getProductById(productId) {
    if (isNaN(productId)) {
        console.error('El ID del producto debe ser un numero valido.');
        process.exit(1);
    }

    console.log(`Consultando producto con ID: ${productId}...\n`);
    const product = await fetchAPI(`/products/${productId}`);
    console.log('Producto obtenido:');
    console.log(JSON.stringify(product, null, 2));
}


async function createProduct(title, price, category){
    console.log("Creando un nuevo producto...\n");

    const priceNumber = parseFloat(price);
    if (isNaN(priceNumber) || priceNumber <= 0) {
        console.error('El precio debe ser un numero mayor a 0.');
        process.exit(1);
    }

    const newProduct = {
        title,
        price: priceNumber,
        category,
        description: `Producto ${title} creado desde CLI`,
        image: 'https://via.placeholder.com/200'
    };

    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newProduct)
    }

    const result = await fetchAPI('/products', options);
    console.log('Producto creado:');
    console.log(JSON.stringify(result, null, 2));

}

async function deleteProduct(productId){
    console.log("Creando un nuevo producto...\n");

    if (isNaN(productId)) {
        console.error('El ID del producto debe ser un numero valido.');
        process.exit(1);
    }

    console.log(`Eliminando producto con ID: ${productId}...\n`);

    const options = {
        method: 'DELETE'
    }

    const result = await fetchAPI(`/products/${productId}`, options);
    console.log('Producto eliminado exitosamente:');
    console.log(JSON.stringify(result, null, 2));
}

function showHelp(){
    console.log(`GESTOR DE PRODUCTOS - FAKE STORE API

    COMANDOS DISPONIBLES:
    Consultar todos los productos:
    npm run start GET products

    Consultar un producto por ID:
    npm run start GET products <productId>
    Ejemplo: npm run start GET products/5

    Crear un nuevo producto:
    npm run start POST products <title> <price> <category>
    Ejemplo: npm run start POST products 'Nuevo Producto' 29.99 'electronics'

    Eliminar un producto por ID:
    npm run start DELETE products <productId>
    Ejemplo: npm run start DELETE products/5
`);
}

async function proccessCommand(){
    if(!method || !resource){
        showHelp();
        process.exit(1);
    }

    const httpMethod = method.toUpperCase();

    switch(httpMethod){
        case 'GET':
            if(resource.includes('/')) {
                const [, productId] = resource.split('/');
                await getProductById(productId);
            } else if (resource === 'products') {
                await getAllProducts();
            } else {
                console.error('Recurso no valido. Usa "products" o "products/<id>"');
                process.exit(1);
            }
            break;
        case 'POST':
            if(resource === 'products'){
                const [title, price, category] = params;
            if(!title || !price || !category){
                console.log('Faltan parametros para crear el producto. Se requieren: <title> <price> <category>');
                process.exit(1);
            } await createProduct(title, price, category);
            } else {
                console.error('Recurso no valido. usa "products"');
                process.exit(1);
            }
            break;
        case 'DELETE':
            if(resource.includes('/')) {
                const [, productId] = resource.split('/');
                await deleteProduct(productId);
            } else {
                console.error('Debes especificar el ID del producto a eliminar en el formato "products/<id>"');
                process.exit(1);
            }
            break;

        default:
            console.error(`Metodo HTTP no soportado: ${httpMethod}`);
            console.log('Metodos disponibles: GET, POST, DELETE');
            process.exit(1);
    }

}

proccessCommand()