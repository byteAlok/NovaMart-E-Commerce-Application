
const { CloudFrontClient, CreateInvalidationCommand } = require("@aws-sdk/client-cloudfront");

const cloudfront = new CloudFrontClient({});

exports.handler = async (event) => {
    console.log("S3 object change event:", JSON.stringify(event));

    const distributionId = process.env.DISTRIBUTION_ID;

    if (!distributionId) {
        throw new Error("DISTRIBUTION_ID environment variable is missing");
    }

    const command = new CreateInvalidationCommand({
        DistributionId: distributionId,

        InvalidationBatch: {
            CallerReference: `${Date.now()}`,

            Paths: {
                Quantity: 1,
                Items: ["/*"]
            }
        }
    });

    const response = await cloudfront.send(command);

    console.log(
        "CloudFront invalidation created:",
        response.Invalidation.Id
    );

    return {
        statusCode: 200,
        body: JSON.stringify({
            message: "CloudFront invalidation created successfully",
            invalidationId: response.Invalidation.Id
        })
    };
};
