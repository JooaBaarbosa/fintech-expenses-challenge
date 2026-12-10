import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { toApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { FormField } from '../components/FormField'
import type { RegisterInput } from '../types/api'

export function RegisterPage() {
  const { signUp, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>()

  if (isAuthenticated) return <Navigate to="/" replace />

  const onSubmit = async (values: RegisterInput) => {
    try {
      await signUp(values)
      toast.success('Conta criada com sucesso')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(toApiError(error).messages.join('\n'))
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h1>Criar conta</h1>
        <FormField label="Nome" htmlFor="name" error={errors.name?.message}>
          <input
            id="name"
            autoComplete="name"
            {...register('name', { required: 'Informe o nome' })}
          />
        </FormField>
        <FormField label="E-mail" htmlFor="email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email', { required: 'Informe o e-mail' })}
          />
        </FormField>
        <FormField label="Senha" htmlFor="password" error={errors.password?.message}>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password', {
              required: 'Informe a senha',
              minLength: { value: 8, message: 'A senha deve ter ao menos 8 caracteres' },
            })}
          />
        </FormField>
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Criando...' : 'Criar conta'}
        </button>
        <p className="muted">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </form>
    </div>
  )
}
