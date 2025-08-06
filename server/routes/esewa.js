import { Router } from 'express';
import dotenv from 'dotenv';
import CryptoJS from 'crypto-js';

dotenv.config();

const router = Router();

router.post('/initiate', async (req, res) => {
    const { productId, amount } = req.body;
    const transaction_uuid = `txn_${Date.now()}`;
    const eSewaUrl = process.env.ESEWA_ENV === 'test' ? process.env.ESEWA_TEST_URL : process.env.ESEWA_PROD_URL;

    const product_service_charge = 10; // Updated service fee
    const product_delivery_charge = 0;
    const tax_amount = 0;

    const formData = {
        amount: amount,
        tax_amount: tax_amount,
        total_amount: amount + product_service_charge + product_delivery_charge + tax_amount,
        transaction_uuid,
        product_code: process.env.ESEWA_MERCHANT_CODE,
        product_service_charge: product_service_charge,
        product_delivery_charge: product_delivery_charge,
        success_url: 'http://localhost:3000/api/payment/success',
        failure_url: 'http://localhost:3000/api/payment/failure',
        signed_field_names: 'total_amount,transaction_uuid,product_code',
    };

    // Generate signature
    const message = `total_amount=${formData.total_amount},transaction_uuid=${formData.transaction_uuid},product_code=${formData.product_code}`;
    const signature = CryptoJS.HmacSHA256(message, process.env.ESEWA_SECRET_KEY).toString(CryptoJS.enc.Base64);

    try {
        res.json({ formData: { ...formData, signature }, eSewaUrl });
    } catch (error) {
        res.status(500).json({ error: 'Failed to initiate payment' });
    }
});

router.get('/success', async (req, res) => {
    const { transaction_uuid, total_amount, product_code, refId } = req.query;
    res.redirect("http://localhost:5173/success")
});


router.get('/failure', (req, res) => {
    // res.send('Payment Failed');
    res.redirect("http://localhost:5173/failure")
});

export default router;