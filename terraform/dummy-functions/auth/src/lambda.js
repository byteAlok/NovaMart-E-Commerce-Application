exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/auth",
        message: "Auth Lambda is working!"
    })
});