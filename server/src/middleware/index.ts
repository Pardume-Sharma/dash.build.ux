import express, { Express } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { config } from '../config/config';
import { rateLimiter } from './rateLimiter';

export const setupMiddleware = (app: Express): void => {
  // Security middleware
  app.use(helmet());
  
  // CORS
  app.use(cors(config.cors));
  
  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  
  // Cookie parser
  app.use(cookieParser(config.cookie.secret));
  
  // Compression
  app.use(compression());
  
  // Logging
  if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }
  
  // Rate limiting
  app.use(rateLimiter);
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });
};
