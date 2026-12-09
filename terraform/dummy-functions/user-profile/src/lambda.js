exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/user-profile",
        message: "User Profile Lambda is working!"
    })
});