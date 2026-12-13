import { Component, inject, input, model, Signal, signal } from '@angular/core';
import { translateObjectSignal, TranslocoDirective } from '@jsverse/transloco';
import { DialogComponent } from '@ombro/shared/ui/ui-primitives';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import {
  FORM_ERRORS,
  InputTextComponent,
  matchFieldsValidator,
  passwordStrengthValidator,
} from '@ombro/shared/ui/ui-forms';
import {
  translationMessage,
  TranslocoRootScopeService,
} from '@ombro/shared/utils/translation-utils';
import { ButtonDirective } from 'primeng/button';
import { PASSWORD_STRENGTH_THRESHOLD } from '@ombro/admin-auth';
import { PasswordStrengthScore } from '@ombro/shared/utils/password-strength';
import { AuthService } from '@ombro/shared/data-access/api-client';
import { firstValueFrom } from 'rxjs';
import { ToastModule } from 'primeng/toast';
import { MessageService, ToastMessageOptions } from 'primeng/api';

type ChangePasswordForm = {
  currentPassword: string;
  newPassword: string;
  newPasswordRepeated: string;
};

type MessageStructure = { title: string; description: string };
type ResponseMessageTranslations = { success: MessageStructure; error: MessageStructure };

@Component({
  selector: 'profile-settings-dialog-password-change',
  imports: [
    DialogComponent,
    TranslocoDirective,
    FormRoot,
    FormField,
    InputTextComponent,
    ButtonDirective,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './password-change.component.html',
  styles: `
    .form-buttons {
      width: 100%;
    }
  `,
})
export class PasswordChangeComponent {
  private static readonly formTranslationsPrefix = 'common.forms.';
  private static readonly formLabelTranslationsPrefix =
    PasswordChangeComponent.formTranslationsPrefix + 'labels.';
  private static readonly initialFormModel: ChangePasswordForm = {
    currentPassword: '',
    newPassword: '',
    newPasswordRepeated: '',
  };

  protected readonly translocoRootScope = inject(TranslocoRootScopeService);
  protected readonly minPasswordStrength = inject(PASSWORD_STRENGTH_THRESHOLD);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);

  isVisible = model.required<boolean>();
  handle = input.required<string>();

  // Form label translations
  protected currentPasswordLabelTranslation = this.translocoRootScope.translate(
    PasswordChangeComponent.formLabelTranslationsPrefix + 'currentPassword',
  );
  protected newPasswordLabelTranslation = this.translocoRootScope.translate(
    PasswordChangeComponent.formLabelTranslationsPrefix + 'newPassword',
  );
  protected repeatNewPasswordLabelTranslation = this.translocoRootScope.translate(
    PasswordChangeComponent.formLabelTranslationsPrefix + 'repeatNewPassword',
  );
  // Button translations
  protected cancelButtonTranslation = this.translocoRootScope.translate('common.buttons.cancel');
  protected submitButtonTranslation = this.translocoRootScope.translate(
    PasswordChangeComponent.formTranslationsPrefix + 'buttons.changePassword',
  );

  private responseMessageTranslations = translateObjectSignal(
    'sections.accountSettings.settings.changePassword.responseMessages',
    {},
    { scope: 'panel/profile' },
  ) as Signal<Partial<ResponseMessageTranslations>>;
  private passwordStrengthScore = signal<PasswordStrengthScore>(0);
  private formModel = signal<ChangePasswordForm>({ ...PasswordChangeComponent.initialFormModel });

  private requiredErrorMessage: string = translationMessage(FORM_ERRORS.required.key);

  protected changePasswordForm = form(
    this.formModel,
    (schemaPath) => {
      required(schemaPath.currentPassword, { message: this.requiredErrorMessage });
      required(schemaPath.newPassword, { message: this.requiredErrorMessage });
      passwordStrengthValidator(schemaPath.newPassword, {
        passwordScore: this.passwordStrengthScore.asReadonly(),
        minPasswordStrength: this.minPasswordStrength,
      });
      required(schemaPath.newPasswordRepeated, { message: this.requiredErrorMessage });
      matchFieldsValidator(schemaPath.newPasswordRepeated, {
        originalField: schemaPath.newPassword,
        originalFieldName: this.newPasswordLabelTranslation,
      });
    },
    {
      submission: {
        action: async (field) => {
          const currentPassword = field.currentPassword().value();
          const newPassword = field.newPassword().value();

          try {
            await firstValueFrom(this.authService.changePassword({ currentPassword, newPassword }));
            this.showToast('success');
          } catch (error) {
            this.showToast('error');
          } finally {
            this.closeDialog();
          }
        },
      },
    },
  );

  protected closeDialog(): void {
    this.isVisible.set(false);
    this.changePasswordForm().reset({ ...PasswordChangeComponent.initialFormModel });
  }

  protected handlePasswordStrength(score: PasswordStrengthScore): void {
    this.passwordStrengthScore.set(score);
  }

  private showToast(variant: 'success' | 'error'): void {
    const buildOptions: (title: string, desc: string, severity: string) => ToastMessageOptions = (
      title,
      desc,
      severity,
    ) => ({ summary: title, detail: desc, severity });
    const translations = this.responseMessageTranslations();
    if (Object.keys(translations).length === 0) return;

    let options: ToastMessageOptions = {};

    switch (variant) {
      case 'success':
        const successTranslations = translations.success!;
        options = buildOptions(
          successTranslations.title,
          successTranslations.description,
          'success',
        );
        break;
      case 'error':
        const errorTranslations = translations.error!;
        options = buildOptions(errorTranslations.title, errorTranslations.description, 'error');
        break;
    }

    this.messageService.add(options);
  }
}
