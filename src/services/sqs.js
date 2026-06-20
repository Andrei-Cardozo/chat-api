const { SQSClient, SendMessageCommand } = require("@aws-sdk/client-sqs");

const client = new SQSClient({
    region: process.env.AWS_REGION
});

async function sendMessageToQueue(message) {

    const command = new SendMessageCommand({
        QueueUrl: process.env.SQS_QUEUE_URL,
        MessageBody: JSON.stringify(message)
    });

    return await client.send(command);
}

module.exports = {
    sendMessageToQueue
};