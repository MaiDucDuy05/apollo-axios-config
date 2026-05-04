const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    imgLink: String
    createdAt: String
  }

  type AuthPayload {
    user: User!
    accessToken: String!
    refreshToken: String!
  }

  type TokenPayload {
    accessToken: String!
    refreshToken: String!
  }

  type Meeting {
    id: ID!
    meetingCode: String!
    title: String
    description: String
    status: String
    date: String
    time: String
    isPrivate: Boolean
    users: [MeetingUser]
    messages: [Message]
    createdAt: String
  }

  type MeetingUser {
    id: ID!
    role: String!
    user: User
    joinedAt: String
  }

  type Message {
    id: ID!
    text: String!
    sender: User
    meetingId: String!
    createdAt: String
  }

  type Query {
    # User Queries
    getAllUsers: [User]
    getUser(id: ID!): User
    me: User

    # Meeting Queries
    getAllMeetings: [Meeting]
    getMeeting(id: ID!): Meeting

    # Message Queries
    getMessagesByMeeting(meetingId: ID!): [Message]
  }

  type Mutation {
    # Auth Mutations
    register(name: String!, email: String!, password: String!): AuthPayload
    login(email: String!, password: String!): AuthPayload
    refreshToken(token: String!): TokenPayload

    # User Mutations
    createUser(name: String!, email: String!, password: String!, imgLink: String): User
    updateUser(id: ID!, name: String, email: String, imgLink: String): User
    deleteUser(id: ID!): Boolean

    # Meeting Mutations
    createMeeting(
      title: String, 
      description: String, 
      date: String!, 
      time: String!, 
      isPrivate: Boolean
    ): Meeting
    addUserToMeeting(meetingId: ID!, userId: ID!, role: String): MeetingUser

    # Message Mutations
    sendMessage(meetingId: ID!, senderId: ID!, text: String!): Message
  }
`;

export default typeDefs;
