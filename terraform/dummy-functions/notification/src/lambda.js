exports.handler = async (event) => ({
    statusCode: 200,
    body: JSON.stringify({
        route: "/api/notification",
        message: "Notification Lambda is working!"
    })
});