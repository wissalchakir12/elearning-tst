import type { Request, Response } from 'express';
import type { GraphqlLoaders } from './create-loaders';

export type GraphqlContext = {
  req: Request;
  res: Response;
  loaders: GraphqlLoaders;
};
