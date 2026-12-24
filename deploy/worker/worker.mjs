import amqp from "amqplib";
import nodemailer from "nodemailer";

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://sras:sras@rabbitmq:5672";
const QUEUE = process.env.RABBITMQ_QUEUE || "sras.jobs";
const DLX = `${QUEUE}.dlx`;
const FAILED_QUEUE = `${QUEUE}.failed`;
const SMTP_HOST = process.env.SMTP_HOST || "mailpit";
const SMTP_PORT = Number(process.env.SMTP_PORT || 1025);
const MAIL_FROM = process.env.MAIL_FROM || "sras@localhost";

const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false,
});

async function handleJob(job) {
  if (!job || typeof job !== "object" || typeof job.type !== "string") {
    throw new Error("Invalid job envelope: expected object with string type");
  }

  if (job.type === "email.send") {
    const { to, subject, text, html } = job.payload || {};
    if (!to || !subject || (!text && !html)) {
      throw new Error(
        "email.send requires payload.to, payload.subject, and payload.text or payload.html",
      );
    }
    const info = await transport.sendMail({ from: MAIL_FROM, to, subject, text, html });
    console.log(`[worker] email.send delivered to ${to} (${info.messageId})`);
    return;
  }

  console.log(`[worker] processed ${job.type}`, job.payload ?? {});
}

async function connectWithRetry() {
  for (;;) {
    try {
      return await amqp.connect(RABBITMQ_URL);
    } catch (error) {
      console.error(`[worker] waiting for rabbitmq: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

async function main() {
  const connection = await connectWithRetry();
  const channel = await connection.createChannel();
  await channel.assertExchange(DLX, "direct", { durable: true });
  await channel.assertQueue(FAILED_QUEUE, { durable: true });
  await channel.bindQueue(FAILED_QUEUE, DLX, "failed");
  await channel.assertQueue(QUEUE, {
    durable: true,
    arguments: {
      "x-dead-letter-exchange": DLX,
      "x-dead-letter-routing-key": "failed",
    },
  });
  await channel.prefetch(5);

  await channel.consume(QUEUE, async (message) => {
    if (!message) return;
    try {
      const job = JSON.parse(message.content.toString("utf8"));
      await handleJob(job);
      channel.ack(message);
    } catch (error) {
      console.error(`[worker] job failed: ${error.message}`);
      channel.nack(message, false, false);
    }
  });

  console.log(`[worker] consuming ${QUEUE} (failed jobs -> ${FAILED_QUEUE})`);

  const shutdown = async () => {
    await channel.close();
    await connection.close();
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((error) => {
  console.error(`[worker] fatal: ${error.message}`);
  process.exit(1);
});
