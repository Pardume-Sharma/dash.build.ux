import { Router } from 'express';
import { User } from '../models/User.model';

const router = Router();

// Test route to create a user
router.post('/test-user', async (req, res) => {
  try {
    const { clerkId, email, firstName, lastName } = req.body;
    
    // Check if user already exists
    let user = await User.findOne({ clerkId });
    
    if (!user) {
      user = new User({
        clerkId,
        email,
        firstName,
        lastName,
        organizationId: 'default-org'
      });
      
      await user.save();
    }
    
    res.json({
      success: true,
      data: user,
      message: user.isNew ? 'User created' : 'User found'
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create user', details: (error as Error).message }
    });
  }
});

// Get user by clerkId
router.get('/user/:clerkId', async (req, res) => {
  try {
    const user = await User.findOne({ clerkId: req.params.clerkId });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' }
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch user' }
    });
  }
});

// Get API tokens for authenticated user
router.get('/api-tokens', async (req, res) => {
  try {
    // For now, we'll use a simple auth check - in production you'd validate the Clerk JWT
    const clerkId = req.headers['x-clerk-user-id'] || 'test_123'; // Temporary for testing
    
    let user = await User.findOne({ clerkId });
    if (!user) {
      // Create test user if it doesn't exist
      user = new User({
        clerkId,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'user'
      });
      await user.save();
    }

    // Return API tokens without sensitive data
    const tokens = user.apiTokens.filter(token => token.isActive).map(token => ({
      tokenId: token.tokenId,
      name: token.name,
      permissions: token.permissions,
      allowedDomains: token.allowedDomains,
      lastUsed: token.lastUsed,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt
    }));

    res.json({
      success: true,
      data: tokens
    });
  } catch (error) {
    console.error('Error fetching API tokens:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch API tokens' }
    });
  }
});

// Create new API token
router.post('/api-tokens', async (req, res) => {
  try {
    const { name, permissions, allowedDomains, expiresInDays } = req.body;
    
    // For now, we'll use a simple auth check - in production you'd validate the Clerk JWT
    const clerkId = req.headers['x-clerk-user-id'] || 'test_123'; // Temporary for testing
    
    let user = await User.findOne({ clerkId });
    if (!user) {
      // Create test user if it doesn't exist
      user = new User({
        clerkId,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'user'
      });
      await user.save();
    }

    // Generate API token
    const { token, tokenData } = await user.generateApiToken(
      name,
      permissions,
      allowedDomains || []
    );

    res.json({
      success: true,
      token,
      data: {
        tokenId: tokenData.tokenId,
        name: tokenData.name,
        permissions: tokenData.permissions,
        allowedDomains: tokenData.allowedDomains,
        expiresAt: tokenData.expiresAt,
        createdAt: tokenData.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating API token:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to create API token', details: (error as Error).message }
    });
  }
});

// Revoke API token
router.delete('/api-tokens/:tokenId', async (req, res) => {
  try {
    const { tokenId } = req.params;
    
    // For now, we'll use a simple auth check - in production you'd validate the Clerk JWT
    const clerkId = req.headers['x-clerk-user-id'] || 'test_123'; // Temporary for testing
    
    let user = await User.findOne({ clerkId });
    if (!user) {
      // Create test user if it doesn't exist
      user = new User({
        clerkId,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'user'
      });
      await user.save();
    }

    const success = await user.revokeApiToken(tokenId);
    
    if (!success) {
      return res.status(404).json({
        success: false,
        error: { message: 'API token not found' }
      });
    }

    res.json({
      success: true,
      message: 'API token revoked successfully'
    });
  } catch (error) {
    console.error('Error revoking API token:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Failed to revoke API token' }
    });
  }
});

export default router;