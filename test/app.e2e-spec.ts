import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Time-Off Microservice E2E', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    await request(app.getHttpServer())
      .post('/balances/sync-from-hcm')
      .expect(201);
  });

  afterEach(async () => {
    await app.close();
  });

  it('should create a time-off request successfully', async () => {
    const response = await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'EMP001',
        locationId: 'LOC001',
        requestedDays: 2,
      })
      .expect(201);

    expect(response.body.status).toBe('PENDING');
    expect(response.body.employeeId).toBe('EMP001');
    expect(response.body.locationId).toBe('LOC001');
    expect(response.body.requestedDays).toBe(2);
  });

  it('should reject invalid request body', async () => {
    await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: '',
        locationId: 'LOC001',
        requestedDays: -2,
        extraField: 'not allowed',
      })
      .expect(400);
  });

  it('should approve a pending time-off request and deduct balance', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'EMP001',
        locationId: 'LOC001',
        requestedDays: 2,
      })
      .expect(201);

    const requestId = createResponse.body.id;

    const approveResponse = await request(app.getHttpServer())
      .post(`/time-off/${requestId}/approve`)
      .expect(201);

    expect(approveResponse.body.status).toBe('APPROVED');

    const balanceResponse = await request(app.getHttpServer())
      .get('/balances/EMP001/LOC001')
      .expect(200);

    expect(balanceResponse.body.availableDays).toBe(8);
  });

  it('should fail if requested days exceed available balance', async () => {
    await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'EMP001',
        locationId: 'LOC001',
        requestedDays: 100,
      })
      .expect(400);
  });

  it('should not allow duplicate approval', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'EMP001',
        locationId: 'LOC001',
        requestedDays: 1,
      })
      .expect(201);

    const requestId = createResponse.body.id;

    await request(app.getHttpServer())
      .post(`/time-off/${requestId}/approve`)
      .expect(201);

    await request(app.getHttpServer())
      .post(`/time-off/${requestId}/approve`)
      .expect(400);
  });

  it('should reject a pending request', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'EMP001',
        locationId: 'LOC001',
        requestedDays: 1,
      })
      .expect(201);

    const requestId = createResponse.body.id;

    const rejectResponse = await request(app.getHttpServer())
      .post(`/time-off/${requestId}/reject`)
      .send({
        managerComment: 'Not approved',
      })
      .expect(201);

    expect(rejectResponse.body.status).toBe('REJECTED');
    expect(rejectResponse.body.managerComment).toBe('Not approved');
  });

  it('should fail for invalid employee/location combination', async () => {
    await request(app.getHttpServer())
      .post('/time-off')
      .send({
        employeeId: 'INVALID',
        locationId: 'LOC001',
        requestedDays: 1,
      })
      .expect(404);
  });
});