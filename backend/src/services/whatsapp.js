const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const hasTwilio = !!(process.env.TWILIO_ACCOUNT_SID && !process.env.TWILIO_ACCOUNT_SID.startsWith('AC' + 'x'));
let twilioClient = null;
if (hasTwilio) {
  const twilio = require('twilio');
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendSMS(phone, message, type, recipientId = null) {
  const isMock = !hasTwilio;

  if (hasTwilio) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });
    } catch (err) {
      console.error(`[SMS ERROR] ${phone}:`, err.message);
    }
  } else {
    console.log(`\n📱 [SMS MOCK] → ${phone}`);
    console.log(`   Type: ${type}`);
    console.log(`   Message: ${message}\n`);
  }

  try {
    await pool.query(
      `INSERT INTO notifications_log (id, recipient_id, phone, message, type, is_mock)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [uuidv4(), recipientId, phone, message, type, isMock]
    );
  } catch {}
}

async function sendOTP(phone, code) {
  const message = `Votre code Djako est : ${code}\nValable 10 minutes. Ne le partagez pas.`;
  await sendSMS(phone, message, 'otp');
}

async function sendPaymentReminder(phone, name, groupName, amount, recipientId) {
  const message = `Bonjour ${name} ! Votre cotisation de ${amount.toLocaleString('fr-CI')} FCFA pour le groupe ${groupName} est due. Merci de regler des que possible. - Djako`;
  await sendSMS(phone, message, 'payment_reminder', recipientId);
}

async function sendPaymentConfirmation(phone, name, groupName, amount, cycle, recipientId) {
  const message = `Paiement confirme ! ${name}, votre cotisation de ${amount.toLocaleString('fr-CI')} FCFA pour ${groupName} (cycle ${cycle}) est enregistree. - Djako`;
  await sendSMS(phone, message, 'payment_confirmed', recipientId);
}

async function sendBeneficiaryNotification(phone, name, groupName, amount, recipientId) {
  const message = `Felicitations ${name} ! C'est votre tour de recevoir la tontine du groupe ${groupName}. Montant : ${amount.toLocaleString('fr-CI')} FCFA. - Djako`;
  await sendSMS(phone, message, 'beneficiary_notif', recipientId);
}

async function sendGroupInvite(phone, inviterName, groupName, inviteCode) {
  const message = `${inviterName} vous invite a rejoindre la tontine ${groupName} sur Djako ! Code d'invitation : ${inviteCode}`;
  await sendSMS(phone, message, 'group_invite');
}

module.exports = {
  sendOTP,
  sendPaymentReminder,
  sendPaymentConfirmation,
  sendBeneficiaryNotification,
  sendGroupInvite,
};
