export class Users {
  id?: number;
  username?: string;
  email!: string;
  password!: string;
  resetCode?: string;

  constructor(data?: Partial<Users>) {
    Object.assign(this, data);
  }
}
