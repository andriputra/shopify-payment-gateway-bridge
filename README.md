# Shopify Payment Gateway Bridge

Starter backend untuk integrasi pembayaran Shopify dengan gateway seperti Xendit, Midtrans, atau provider lain yang modelnya:

1. Create Payment via API
2. User melakukan pembayaran di halaman gateway
3. Gateway mengirim webhook ke backend
4. Backend memverifikasi webhook
5. Backend meng-update order di Shopify

## Catatan penting

Implementasi ini adalah **offsite payment bridge**. Untuk menampilkan metode pembayaran native langsung di checkout Shopify, biasanya ada requirement tambahan dari Shopify dan tidak semua store/app bisa memakai model itu. Starter ini cocok untuk flow redirect/payment link/Snap yang setelah dibayar akan menyinkronkan status order ke Shopify.

## Struktur

- `src/routes/payments.ts`: endpoint create payment
- `src/routes/webhooks.ts`: endpoint webhook dari gateway
- `src/providers/*`: adapter per payment gateway
- `src/services/payment-store.ts`: simpan mapping pembayaran dan order Shopify
- `src/services/shopify-service.ts`: update order di Shopify via Admin GraphQL

## Quick Start

1. Copy `.env.example` menjadi `.env`
2. Isi credential Shopify dan payment gateway
3. Install dependency:

```bash
npm install
```

4. Jalankan mode development:

```bash
npm run dev
```

## API Create Payment

`POST /api/payments/create`

Contoh body:

```json
{
  "provider": "xendit",
  "shopifyOrderId": "gid://shopify/Order/1234567890",
  "orderNumber": "ORDER-1001",
  "amount": 150000,
  "currency": "IDR",
  "customer": {
    "fullName": "Budi Santoso",
    "email": "budi@example.com"
  },
  "returnUrl": "https://your-store.example.com/payment/finish"
}
```

Contoh response:

```json
{
  "success": true,
  "data": {
    "provider": "xendit",
    "referenceId": "pay_...",
    "externalId": "ORDER-1001",
    "paymentUrl": "https://checkout.example.com/..."
  }
}
```

## Webhook Endpoint

- Xendit: `POST /webhooks/gateway/xendit`
- Midtrans: `POST /webhooks/gateway/midtrans`

Set webhook URL ini pada dashboard masing-masing gateway.

## Konfigurasi Provider

### Xendit

- `XENDIT_SECRET_KEY`
- `XENDIT_WEBHOOK_TOKEN`

Starter ini membuat invoice Xendit melalui endpoint `/v2/invoices`.

### Midtrans

- `MIDTRANS_SERVER_KEY`
- `MIDTRANS_CLIENT_KEY`
- `MIDTRANS_IS_PRODUCTION`

Starter ini membuat Snap transaction melalui endpoint `/snap/v1/transactions`.

## Flow Sistem

```text
Shopify App/Backend
  -> Create payment ke gateway
  -> Simpan relasi {shopifyOrderId <-> externalPaymentId}
  -> Redirect / tampilkan payment URL ke user

Gateway
  -> User bayar
  -> Gateway kirim webhook

Backend
  -> Verify signature / token webhook
  -> Cari payment mapping
  -> Jika sukses: mark order as paid di Shopify
```

## Menambah Provider Baru

1. Buat file adapter baru di `src/providers`
2. Implementasikan interface `PaymentProvider`
3. Tambahkan ke `providerRegistry` di `src/providers/index.ts`

## Batasan starter ini

- Penyimpanan payment masih file-based JSON agar cepat dipakai untuk PoC
- Belum ada UI admin embedded untuk input credential dari dashboard Shopify
- Belum ada OAuth install flow Shopify app

Kalau Anda mau, langkah berikutnya paling masuk akal adalah saya lanjutkan dengan:

1. menambahkan OAuth Shopify app install flow
2. menambahkan admin UI untuk input API key per-store
3. menambahkan database production-ready
