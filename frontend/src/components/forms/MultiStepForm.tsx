'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { getApiUrl } from '@/lib/api';
import { Link, useRouter } from '@/i18n/navigation';

const PROJECT_TYPE_KEYS = [
  { value: '', key: 'placeholder' },
  { value: 'custom-app', key: 'customApp' },
  { value: 'consulting', key: 'consulting' },
  { value: 'maintenance', key: 'maintenance' },
  { value: 'other', key: 'other' },
] as const;

const TIMELINE_KEYS = [
  { value: '', key: 'placeholder' },
  { value: 'asap', key: 'asap' },
  { value: '1-3mo', key: '1-3mo' },
  { value: '3-6mo', key: '3-6mo' },
  { value: 'flexible', key: 'flexible' },
] as const;

/** Values are stored as-is on the lead record. */
const BUDGET_RANGE_KEYS = [
  { value: 'under-500jt', key: 'under500jt' },
  { value: '500jt-1m', key: '500jtTo1m' },
  { value: '1m-5m', key: '1mTo5m' },
  { value: '5m-plus', key: '5mPlus' },
] as const;

const STEP_KEYS = ['contact', 'project', 'confirm'] as const;

interface FormData {
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  projectType: string;
  serviceType?: string;
  budgetRange?: string;
  timeline: string;
  message: string;
  consent: boolean;
  honeypot?: string;
}

interface MultiStepFormProps {
  source?: string;
  pageSource?: string;
  defaultService?: string;
  services?: { value: string; label: string }[];
}

export function MultiStepForm({ source = 'contact-form', pageSource, defaultService, services: servicesProp }: MultiStepFormProps) {
  const t = useTranslations('pages');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [serviceOptions, setServiceOptions] = useState<{ value: string; label: string }[]>(servicesProp || []);
  const router = useRouter();

  const projectTypes = useMemo(
    () => PROJECT_TYPE_KEYS.map((o) => ({ value: o.value, label: t(`forms.multiStep.projectTypes.${o.key}`) })),
    [t],
  );
  const timelineOptions = useMemo(
    () => TIMELINE_KEYS.map((o) => ({ value: o.value, label: t(`forms.multiStep.timelines.${o.key}`) })),
    [t],
  );
  const budgetOptions = useMemo(
    () => BUDGET_RANGE_KEYS.map((o) => ({ value: o.value, label: t(`forms.multiStep.budgetRanges.${o.key}`) })),
    [t],
  );
  const steps = useMemo(() => STEP_KEYS.map((key) => t(`forms.multiStep.steps.${key}`)), [t]);

  const { register, handleSubmit, trigger, formState: { errors }, getValues, control } = useForm<FormData>({
    defaultValues: {
      serviceType: defaultService || '',
      projectType: '',
      timeline: '',
      consent: false,
    },
  });

  const values = useWatch({ control });

  useEffect(() => {
    if (servicesProp?.length) {
      const timeoutId = setTimeout(() => {
        setServiceOptions(servicesProp);
      }, 0);

      return () => clearTimeout(timeoutId);
    }

    let ignore = false;
    fetch(getApiUrl('/services'))
      .then((res) => res.json())
      .then((json) => {
        if (ignore) return;
        const services = (json.data || []) as { slug: string; name: string }[];
        setServiceOptions(services.map((s) => ({ value: s.slug, label: s.name })));
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [servicesProp]);

  async function validateStep(s: number) {
    if (s === 0) return trigger(['name', 'email']);
    if (s === 1) return trigger(['projectType', 'timeline', 'message']);
    return trigger(['consent']);
  }

  async function checkEmail(email: string) {
    try {
      const res = await fetch(getApiUrl('/leads/check-duplicate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (json.data?.isDuplicate) {
        setEmailError(t('forms.multiStep.errors.duplicate'));
      } else {
        setEmailError('');
      }
    } catch { /* ignore */ }
  }

  async function nextStep() {
    const valid = await validateStep(step);
    if (!valid) return;
    if (step === 0) await checkEmail(getValues('email'));
    setStep((s) => Math.min(s + 1, 2));
  }

  async function onSubmit(data: FormData) {
    if (!data.consent) return;
    setLoading(true);
    try {
      const res = await fetch(getApiUrl('/leads'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          source,
          pageSource: pageSource || (typeof window !== 'undefined' ? window.location.pathname : '/contact'),
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || t('forms.multiStep.errors.sendFailed'));
      router.push(`/thank-you?leadId=${json.data.leadId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : t('forms.multiStep.errors.generic'));
    } finally {
      setLoading(false);
    }
  }

  const projectLabel = projectTypes.find((o) => o.value === values.projectType)?.label || values.projectType;
  const timelineLabel = timelineOptions.find((o) => o.value === values.timeline)?.label || values.timeline;
  const serviceLabel = serviceOptions.find((o) => o.value === values.serviceType)?.label || values.serviceType || '—';
  const budgetLabel = budgetOptions.find((o) => o.value === values.budgetRange)?.label || t('forms.multiStep.budgetUnset');

  return (
    <div className="dn-brief">
      <ol className="dn-brief__steps" aria-label={t('contact.stepsLabel')}>
        {steps.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined}>
            {label}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="text" {...register('honeypot')} className="hidden" tabIndex={-1} autoComplete="off" />

        {step === 0 && (
          <div className="dn-brief__fields">
            <div className="dn-brief__pair">
              <Input
                label={t('forms.multiStep.nameLabel')}
                {...register('name', { required: t('forms.multiStep.errors.nameRequired') })}
                error={errors.name?.message}
                required
              />
              <Input
                label={t('forms.multiStep.emailLabel')}
                type="email"
                {...register('email', { required: t('forms.multiStep.errors.emailRequired') })}
                error={errors.email?.message || emailError}
                required
              />
            </div>
            <div className="dn-brief__pair">
              <Input label={t('forms.multiStep.phoneLabel')} type="tel" {...register('phone')} />
              <Input label={t('forms.multiStep.companyLabel')} {...register('companyName')} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="dn-brief__fields">
            <Select
              label={t('forms.multiStep.projectTypeLabel')}
              options={projectTypes}
              {...register('projectType', { required: t('forms.multiStep.errors.projectTypeRequired') })}
              error={errors.projectType?.message}
              required
            />
            {serviceOptions.length > 0 && (
              <Select
                label={t('forms.multiStep.serviceLabel')}
                options={[{ value: '', label: t('forms.multiStep.servicePlaceholder') }, ...serviceOptions]}
                {...register('serviceType')}
              />
            )}
            <Select
              label={t('forms.multiStep.budgetLabel')}
              options={[{ value: '', label: t('forms.multiStep.budgetPlaceholder') }, ...budgetOptions]}
              {...register('budgetRange')}
            />
            <Select
              label={t('forms.multiStep.timelineLabel')}
              options={timelineOptions}
              {...register('timeline', { required: t('forms.multiStep.errors.timelineRequired') })}
              error={errors.timeline?.message}
              required
            />
            <Textarea
              label={t('forms.multiStep.messageLabel')}
              rows={5}
              {...register('message', {
                required: t('forms.multiStep.errors.messageRequired'),
                minLength: { value: 50, message: t('forms.multiStep.errors.messageMin') },
                maxLength: { value: 500, message: t('forms.multiStep.errors.messageMax') },
              })}
              error={errors.message?.message}
              required
              placeholder={t('forms.multiStep.messagePlaceholder')}
            />
          </div>
        )}

        {step === 2 && (
          <div className="dn-brief__fields">
            <dl className="dn-brief__summary">
              <div>
                <dt>{t('forms.multiStep.summary.name')}</dt>
                <dd>{values.name}</dd>
              </div>
              <div>
                <dt>{t('forms.multiStep.summary.email')}</dt>
                <dd>{values.email}</dd>
              </div>
              {values.phone && (
                <div>
                  <dt>{t('forms.multiStep.summary.phone')}</dt>
                  <dd>{values.phone}</dd>
                </div>
              )}
              {values.companyName && (
                <div>
                  <dt>{t('forms.multiStep.summary.company')}</dt>
                  <dd>{values.companyName}</dd>
                </div>
              )}
              <div>
                <dt>{t('forms.multiStep.summary.projectType')}</dt>
                <dd>{projectLabel}</dd>
              </div>
              <div>
                <dt>{t('forms.multiStep.summary.service')}</dt>
                <dd>{serviceLabel}</dd>
              </div>
              <div>
                <dt>{t('forms.multiStep.summary.budget')}</dt>
                <dd>{budgetLabel}</dd>
              </div>
              <div>
                <dt>{t('forms.multiStep.summary.timeline')}</dt>
                <dd>{timelineLabel}</dd>
              </div>
              <div>
                <dt>{t('forms.multiStep.summary.message')}</dt>
                <dd>{values.message}</dd>
              </div>
            </dl>
            <label className="dn-brief__consent">
              <input
                type="checkbox"
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
                {...register('consent', { required: t('forms.multiStep.errors.consentRequired') })}
              />
              <span>
                {t.rich('forms.multiStep.consent', {
                  link: (chunks) => (
                    <Link href="/privacy">{chunks}</Link>
                  ),
                })}
              </span>
            </label>
            {errors.consent && (
              <p id="consent-error" className="dn-brief__error" role="alert">
                {errors.consent.message}
              </p>
            )}
            <Alert variant="info">{t('forms.multiStep.responseNote')}</Alert>
          </div>
        )}

        <div className="dn-brief__actions">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)}>
              {t('forms.multiStep.back')}
            </Button>
          ) : <span />}
          {step < 2 ? (
            <Button type="button" onClick={nextStep}>{t('forms.multiStep.next')}</Button>
          ) : (
            <Button type="submit" loading={loading}>{t('forms.multiStep.submit')}</Button>
          )}
        </div>
      </form>
    </div>
  );
}
