import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { CourseCertificateService } from './course-certificate.service';

@Resolver()
export class CertificateResolver {
  constructor(private readonly certificates: CourseCertificateService) {}

  @Query(() => GraphQLJSON)
  verifyCertificate(@Args('code') code: string) {
    return this.certificates.verifyByCode(code.trim());
  }

  @Mutation(() => GraphQLJSON)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async revokeCertificate(
    @Args('id') id: string,
    @Args('reason', { nullable: true, type: () => String }) reason?: string,
  ) {
    await this.certificates.revokeCertificate(id, reason);
    return { ok: true };
  }
}
