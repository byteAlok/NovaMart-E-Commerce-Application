exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/checkout",
        message: "Checkout Lambda is working!"
    })
});