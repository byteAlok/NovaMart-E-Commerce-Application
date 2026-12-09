exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/products",
        message: "Products Lambda is working!"
    })
});