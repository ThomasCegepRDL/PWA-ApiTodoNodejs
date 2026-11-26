export class ForbiddenError extends Error {
  public statusCode: number = 403;

  constructor(message: string) {
    super(message);
  }
}