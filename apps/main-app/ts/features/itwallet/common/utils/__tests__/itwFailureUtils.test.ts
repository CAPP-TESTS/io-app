import { Errors } from "@pagopa/io-react-native-wallet";

import {
  isAnprPid404Failure,
  isAssertionGenerationError,
  isLocalIntegrityError,
  isMrtdTaxIdCodeMismatchFailure
} from "../itwFailureUtils";

const integrityError = (code: string) =>
  Object.assign(new Error(`${code} description`), { code });

describe("isAssertionGenerationError", () => {
  it("returns true for GENERATION_ASSERTION_FAILED integrity errors", () => {
    expect(
      isAssertionGenerationError(integrityError("GENERATION_ASSERTION_FAILED"))
    ).toBe(true);
  });

  it("returns false for other integrity error codes", () => {
    expect(
      isAssertionGenerationError(integrityError("GENERATION_KEY_FAILED"))
    ).toBe(false);
    expect(
      isAssertionGenerationError(integrityError("REQUEST_ATTESTATION_FAILED"))
    ).toBe(false);
    expect(isAssertionGenerationError(new Error("UNEXPECTED"))).toBe(false);
  });

  it("returns false for non-Error values", () => {
    expect(isAssertionGenerationError("GENERATION_ASSERTION_FAILED")).toBe(
      false
    );
    expect(isAssertionGenerationError(null)).toBe(false);
    expect(isAssertionGenerationError(undefined)).toBe(false);
    expect(isAssertionGenerationError(42)).toBe(false);
  });
});

describe("isLocalIntegrityError", () => {
  test.each([
    { name: "integrity code", error: integrityError("PREPARE_FAILED") },
    { name: "integrity code", error: integrityError("UNSUPPORTED_SERVICE") },
    { name: "crypto code as message", error: new Error("UNSUPPORTED_DEVICE") },
    {
      name: "crypto code as message",
      error: new Error("WRONG_KEY_CONFIGURATION")
    }
  ])("returns true for a local error with $name", ({ error }) => {
    expect(isLocalIntegrityError(error)).toBe(true);
  });

  test.each([
    {
      name: "other integrity code",
      error: integrityError("REQUEST_TOKEN_FAILED")
    },
    { name: "unknown message", error: new Error("UNEXPECTED") },
    { name: "non-Error value", error: "PREPARE_FAILED" }
  ])("returns false for $name", ({ error }) => {
    expect(isLocalIntegrityError(error)).toBe(false);
  });
});

describe("isAnprPid404Failure", () => {
  it("returns true for ANPR credential_not_found issuer 404 errors", () => {
    const error = new Errors.IssuerResponseError({
      code: Errors.IssuerResponseErrorCodes.CredentialInvalidStatus,
      message: "PID issuance failed",
      reason: { error: "credential_not_found" },
      statusCode: 404
    });

    expect(isAnprPid404Failure(error)).toBe(true);
  });

  it("returns false when credential_not_found is missing from the reason", () => {
    const error = new Errors.IssuerResponseError({
      code: Errors.IssuerResponseErrorCodes.CredentialInvalidStatus,
      message: "PID issuance failed",
      reason: { error: "unexpected_error" },
      statusCode: 404
    });

    expect(isAnprPid404Failure(error)).toBe(false);
  });

  it("returns false when the issuer error code does not match", () => {
    const error = new Errors.IssuerResponseError({
      code: Errors.IssuerResponseErrorCodes.CredentialRequestFailed,
      message: "PID issuance failed",
      reason: { error: "credential_not_found" },
      statusCode: 404
    });

    expect(isAnprPid404Failure(error)).toBe(false);
  });
});

describe("isMrtdTaxIdCodeMismatchFailure", () => {
  it("returns true for MRTD tax id code mismatch issuer errors", () => {
    const error = new Errors.IssuerResponseError({
      message: "MRTD PoP verification failed",
      reason: { error: "tax_id_code_mismatch" },
      statusCode: 400
    });

    expect(isMrtdTaxIdCodeMismatchFailure(error)).toBe(true);
  });

  it("returns false when the issuer error reason is not tax_id_code_mismatch", () => {
    const error = new Errors.IssuerResponseError({
      message: "MRTD PoP verification failed",
      reason: { error: "unexpected_error" },
      statusCode: 400
    });

    expect(isMrtdTaxIdCodeMismatchFailure(error)).toBe(false);
  });

  it("returns false when the status code is not 400", () => {
    const error = new Errors.IssuerResponseError({
      message: "MRTD PoP verification failed",
      reason: { error: "tax_id_code_mismatch" },
      statusCode: 500
    });

    expect(isMrtdTaxIdCodeMismatchFailure(error)).toBe(false);
  });

  it("returns false for unrelated errors", () => {
    expect(isMrtdTaxIdCodeMismatchFailure(new Error("UNEXPECTED"))).toBe(false);
    expect(isMrtdTaxIdCodeMismatchFailure(undefined)).toBe(false);
  });
});
