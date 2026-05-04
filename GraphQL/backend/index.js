import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { connectDB, sequelize } from './src/config/postgres.js';
import { authService } from './src/services/Auth.service.js';

// Sync database
const syncDB = async () => {
  await connectDB();
  const alter = process.env.DB_ALTER === 'true';
  await sequelize.sync({ alter });
  console.log('Database models synced');
};

await syncDB();

import typeDefs from './src/graphql/typeDefs/index.js';
import resolvers from './src/graphql/resolvers/index.js';

// The ApolloServer constructor requires two parameters: your schema
// definition and your set of resolvers.
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// Passing an ApolloServer instance to the `startStandaloneServer` function:
const { url } = await startStandaloneServer(server, {
  listen: { port: process.env.PORT || 4000 },
  context: async ({ req }) => {
    const token = req.headers.authorization?.replace('Bearer ', '') || '';
    let user = null;
    if (token) {
      user = authService.verifyAccessToken(token);
    }
    return { user };
  },
});

console.log(`🚀  Server ready at: ${url}`);
