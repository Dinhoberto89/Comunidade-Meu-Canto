import type { Meta, StoryObj } from '@storybook/react';
import { Input, Textarea, Select } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: false },
  },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    placeholder: 'Digite algo...',
    label: 'Label do campo',
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const WithHint: Story = {
  args: {
    placeholder: 'seu@email.com',
    label: 'E-mail',
    hint: 'Usaremos apenas para login',
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const WithError: Story = {
  args: {
    placeholder: 'seu@email.com',
    label: 'E-mail',
    error: 'E-mail inválido',
    defaultValue: 'email-invalido',
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const Disabled: Story = {
  args: {
    placeholder: 'Não editável',
    label: 'Campo desabilitado',
    disabled: true,
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const WithLeftIcon: Story = {
  args: {
    placeholder: 'Buscar...',
    label: 'Busca',
    leftIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
    ),
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const WithRightIcon: Story = {
  args: {
    placeholder: 'Senha',
    label: 'Senha',
    type: 'password',
    rightIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const Required: Story = {
  args: {
    placeholder: 'Nome completo',
    label: 'Nome completo *',
    required: true,
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const FormExample: Story = {
  render: () => (
    <form style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Input label="Nome completo" placeholder="Seu nome" required />
      <Input label="E-mail" type="email" placeholder="seu@email.com" required />
      <Input label="Senha" type="password" placeholder="••••••••" hint="Mínimo 8 caracteres" required />
      <Button type="submit" fullWidth>Cadastrar</Button>
    </form>
  ),
};

/* ---- TEXTAREA STORIES ---- */
const textareaMeta: Meta<typeof Textarea> = {
  title: 'Components/Textarea',
  component: Textarea,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};

export const TextareaDefault: StoryObj<typeof Textarea> = {
  args: {
    placeholder: 'Escreva sua descrição...',
    label: 'Descrição',
    rows: 4,
  },
  decorators: [(Story) => <div style={{ width: '400px' }}><Story /></div>],
};

export const TextareaWithError: StoryObj<typeof Textarea> = {
  args: {
    placeholder: 'Descrição do exercício...',
    label: 'Descrição',
    error: 'A descrição é obrigatória',
    rows: 4,
  },
  decorators: [(Story) => <div style={{ width: '400px' }}><Story /></div>],
};

/* ---- SELECT STORIES ---- */
const selectMeta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};

export const SelectDefault: StoryObj<typeof Select> = {
  args: {
    label: 'Categoria',
    placeholder: 'Selecione uma opção',
    options: [
      { value: 'respiracao', label: 'Respiração' },
      { value: 'vocalizes', label: 'Vocalizes' },
      { value: 'afinacao', label: 'Afinação' },
      { value: 'ressonancia', label: 'Ressonância' },
      { value: 'apoio', label: 'Apoio' },
    ],
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};

export const SelectWithError: StoryObj<typeof Select> = {
  args: {
    label: 'Nível',
    placeholder: 'Selecione o nível',
    error: 'Selecione um nível',
    options: [
      { value: 'iniciante', label: 'Iniciante' },
      { value: 'intermediario', label: 'Intermediário' },
      { value: 'avancado', label: 'Avançado' },
    ],
  },
  decorators: [(Story) => <div style={{ width: '320px' }}><Story /></div>],
};