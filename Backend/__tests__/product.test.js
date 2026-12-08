
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const Product = require('../models/Product');
const { getIO } = require('../config/socket');

jest.mock('../models/Product');

jest.mock('../config/socket', () => ({
    getIO: jest.fn()
}));

jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop Product API Tests', () => {
    let mockEmit;

    const validProductId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        jest.clearAllMocks();

        mockEmit = jest.fn();

        getIO.mockReturnValue({
            to: jest.fn().mockReturnValue({
                emit: mockEmit
            })
        });
    });

    // Test 1: Fetch products
    test('GET should return logged-in user products', async () => {
        Product.find.mockResolvedValue([
            {
                _id: validProductId,
                productName: 'Milk',
                category: 'Dairy',
                user: 'user123'
            }
        ]);

        const response = await request(app)
            .get('/api/products');

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);

        expect(Product.find).toHaveBeenCalledWith({
            user: 'user123'
        });
    });

    // Test 2: Add product
    test('POST should create a product', async () => {
        Product.create.mockResolvedValue({
            _id: validProductId,
            productName: 'Milk',
            category: 'Dairy',
            user: 'user123'
        });

        const response = await request(app)
            .post('/api/products')
            .send({
                productName: 'Milk',
                category: 'Dairy',
                manufacturingDate: '2026-12-01',
                expiryDate: '2026-12-15',
                productQuantity: 2
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.productName).toBe('Milk');

        expect(Product.create).toHaveBeenCalledWith(
            expect.objectContaining({
                productName: 'Milk',
                user: 'user123'
            })
        );

        expect(mockEmit).toHaveBeenCalledWith(
            'product:changed',
            { action: 'created' }
        );
    });

    // Test 3: Reject unauthorized fields
    test('POST should reject fields that are not permitted', async () => {
        const response = await request(app)
            .post('/api/products')
            .send({
                productName: 'Milk',
                category: 'Dairy',
                manufacturingDate: '2026-12-01',
                expiryDate: '2026-12-15',
                productQuantity: 2,
                user: 'anotherUser'
            });

        expect(response.statusCode).toBe(400);
        expect(Product.create).not.toHaveBeenCalled();
    });

    // Test 4: Update product
    test('PUT should update an existing product', async () => {
        const mockProduct = {
            _id: validProductId,
            productName: 'Milk',
            category: 'Dairy',
            save: jest.fn().mockResolvedValue(true)
        };

        Product.findOne.mockResolvedValue(mockProduct);

        const response = await request(app)
            .put(`/api/products/${validProductId}`)
            .send({
                productName: 'Updated Milk'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.productName).toBe('Updated Milk');

        expect(Product.findOne).toHaveBeenCalledWith({
            _id: validProductId,
            user: 'user123'
        });

        expect(mockProduct.save).toHaveBeenCalled();

        expect(mockEmit).toHaveBeenCalledWith(
            'product:changed',
            { action: 'updated' }
        );
    });

    // Test 5: Update product not found
    test('PUT should return 404 when product is not found', async () => {
        Product.findOne.mockResolvedValue(null);

        const response = await request(app)
            .put(`/api/products/${validProductId}`)
            .send({
                productName: 'Updated Milk'
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Product not found');
        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 6: Reject invalid product ID during update
    test('PUT should reject an invalid product ID', async () => {
        const response = await request(app)
            .put('/api/products/invalid123')
            .send({
                productName: 'Updated Milk'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid product ID.');
        expect(Product.findOne).not.toHaveBeenCalled();
    });

    // Test 7: Delete product
    test('DELETE should delete an existing product', async () => {
        Product.findOneAndDelete.mockResolvedValue({
            _id: validProductId,
            productName: 'Milk'
        });

        const response = await request(app)
            .delete(`/api/products/${validProductId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.message)
            .toBe('Product deleted successfully');

        expect(Product.findOneAndDelete).toHaveBeenCalledWith({
            _id: validProductId,
            user: 'user123'
        });

        expect(mockEmit).toHaveBeenCalledWith(
            'product:changed',
            { action: 'deleted' }
        );
    });

    // Test 8: Delete product not found
    test('DELETE should return 404 when product is not found', async () => {
        Product.findOneAndDelete.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/products/${validProductId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Product not found');
        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 9: Reject invalid product ID during deletion
    test('DELETE should reject an invalid product ID', async () => {
        const response = await request(app)
            .delete('/api/products/invalid123');

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid product ID.');
        expect(Product.findOneAndDelete).not.toHaveBeenCalled();
    });
});
