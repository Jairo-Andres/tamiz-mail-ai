# Despliegue en AWS

La plantilla se valida con cfn-lint y se construye con `sam build` en cada cambio, pero **todavía no se ha desplegado en una cuenta real**.

Crea la API en Lambda con dirección pública, una cola SQS con su cola de fallidos, registros de 7 días y dos alarmas. La base sigue en Supabase.

Necesitas AWS CLI, SAM CLI y Docker.

## 1. Primero, la alerta de presupuesto

```bash
aws cloudformation deploy --region us-east-1 --stack-name tamiz-presupuesto \
  --template-file infra/aws/presupuesto.yaml --parameter-overrides Correo=TU_CORREO LimiteUsd=1
```

La alerta avisa, pero no detiene el gasto.

## 2. Desplegar

```bash
sam build --template infra/aws/template.yaml
sam deploy --guided --stack-name tamiz --capabilities CAPABILITY_IAM --resolve-image-repos
```

SAM pide los secretos y no los muestra. No guardes `samconfig.toml` en el repositorio.

La plantilla reserva 5 ejecuciones simultáneas para limitar el gasto. Las cuentas nuevas pueden tener un límite total de 10 y rechazar esa reserva; en ese caso, pide un aumento o quita `ReservedConcurrentExecutions`.

## 3. Comprobar

```bash
curl "$(aws cloudformation describe-stacks --stack-name tamiz --query 'Stacks[0].Outputs[0].OutputValue' --output text)health"
```

## 4. Eliminar

```bash
sam delete --stack-name tamiz
aws cloudformation delete-stack --region us-east-1 --stack-name tamiz-presupuesto
```
