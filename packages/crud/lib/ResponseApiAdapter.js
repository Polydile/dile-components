/**
 * Default Response Adapter configuration class
 * 
 * You may extend this class and overwrite its methods to create customized response adapters
 */

export class ResponseApiAdapter {
  
  setResponse(response) {
    this.response = response;
  }

  getData() {
    return this.response.data;
  }

  getMessage() {
    return this.response.message;
  }
  
  /**
   * Validation errors of the response, `{ fieldName: message }`, the same shape as the errors of
   * the frontend validation. Fields with an array of messages (Laravel) keep the first one; the
   * full response is still available in the event detail (`previousDetail`).
   * @returns {Object<string, string>} `{}` when there are no errors
   */
  getValidationErrors() {
    const errors = this.response?.errors;
    if (!errors || typeof errors !== 'object' || Array.isArray(errors)) {
      return {};
    }
    const flattened = {};
    for (const [name, error] of Object.entries(errors)) {
      flattened[name] = Array.isArray(error) ? (error[0] ?? '') : error;
    }
    return flattened;
  }

  getElementList() {
    return this.response.data;
  }

  getPaginationData() {
    return this.response.data;
  }

  getIds() {
    return this.response.data;
  }

  /**
   * Maximum number of ids the server accepts in /allids, sent with paginated listings.
   * Returns null when the server doesn't send it or has no limit.
   */
  getMaxIds() {
    return this.response.data?.maxIds ?? null;
  }

  getActionResponseMessage() {
    return this.response.message;
  }
  getActionResponseActionName() {
    return this.response.data.action;
  }
  getActionResponseActionData() {
    return this.response.data.data;
  }
  getActionResponseValidationErrorMessage() {
    return this.response.message
  }
}