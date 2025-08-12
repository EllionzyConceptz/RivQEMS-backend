import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { initializeTransaction, verifyTransaction } from '../utils/paystack.js';
import { Payment } from '../models/Payment.js';
import { School } from '../models/School.js';
import crypto from 'crypto';
import { config } from '../config/env.js';

const router = Router();

// initialize payment for a school service
router.post('/init', 
  body('schoolCode').notEmpty(),
  body('service').isIn(['ATTESTATION','PLACEMENT']),
  body('amount').isInt({ min: 100 }), // amount in kobo
  body('email').isEmail(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const school = await School.findOne({ schoolCode: req.body.schoolCode });
    if (!school) return res.status(404).json({ message: 'School not found' });

    const reference = `RIVQEMS_${Date.now()}_${Math.floor(Math.random()*100000)}`;

    const init = await initializeTransaction({
      email: req.body.email,
      amount: req.body.amount, // in kobo
      reference,
      metadata: { service: req.body.service, schoolCode: req.body.schoolCode }
    });

    await Payment.create({
      school: school._id,
      service: req.body.service,
      amount: req.body.amount,
      reference,
      status: 'initialized',
      metadata: init.data
    });

    res.json({ authorization_url: init.data.authorization_url, reference });
  }
);

// Paystack webhook
router.post('/webhook', async (req, res) => {
  // verify signature
  const signature = req.headers['x-paystack-signature'];
  const hash = crypto.createHmac('sha512', config.paystackSecretKey).update(JSON.stringify(req.body)).digest('hex');
  if (signature !== hash) return res.status(401).json({ message: 'Invalid signature' });

  const event = req.body;
  if (event.event === 'charge.success') {
    const ref = event.data.reference;
    const payment = await Payment.findOne({ reference: ref });
    if (payment) {
      const verify = await verifyTransaction(ref);
      if (verify.data.status === 'success') {
        payment.status = 'success';
        payment.metadata = verify.data;
        await payment.save();
      } else {
        payment.status = 'failed';
        payment.metadata = verify.data;
        await payment.save();
      }
    }
  }
  res.json({ received: true });
});

// verify payment by reference
router.get('/verify/:reference', async (req, res) => {
  const verify = await verifyTransaction(req.params.reference);
  res.json(verify);
});

export default router;