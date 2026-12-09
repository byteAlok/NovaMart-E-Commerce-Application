exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/order-history",
        message: "Order History Lambda is working!"
    })
});