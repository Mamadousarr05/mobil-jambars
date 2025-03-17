import {
    AbstractControl,
    AsyncValidator,
    ValidationErrors,
    ValidatorFn,
  } from '@angular/forms';
  export function specialCharacterValidator(): ValidatorFn {
    return (control) => {
      const hasSpecialCharacter = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(
        control.value
      );
  
      return hasSpecialCharacter ? { hasSpecialCharacter: true } : null;
    };
  }
  
  export function notBlankValidator(typeControl: string): ValidatorFn {
    return (control) => {
      let hasOnlyBlank;
  
      switch (typeControl) {
        case 'string':
          hasOnlyBlank = /^\s+$/.test(control.value);
          break;
        case 'object':
          if (typeof control.value == 'string') {
            hasOnlyBlank = true;
            break;
          }
  
          hasOnlyBlank = false;
          break;
      }
  
      return hasOnlyBlank ? { hasOnlyBlank: true } : null;
    };
  }
  