exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/seller-profile",
        message: "Seller Profile Lambda is working!"
    })
});