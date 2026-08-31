export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  createdAt: string;
  following: string[];
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage?: Message;
  createdAt: string;
}
