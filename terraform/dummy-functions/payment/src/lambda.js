exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/payment",
        message: "Payment Lambda is working!"
    })
});