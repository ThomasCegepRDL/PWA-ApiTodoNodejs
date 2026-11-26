
export class AuthentificationError extends Error {
  public statusCode: number = 401;

  constructor(message: string) {
    super(message);
  }
}