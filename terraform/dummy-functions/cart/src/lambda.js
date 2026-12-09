exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/cart",
        message: "Cart Lambda is working!"
    })
});