# PortLake Azure Infrastructure

This project uses Terraform to provision Azure resources for a secure data lake and data ingestion pipeline.

## Prerequisites
- [Terraform](https://www.terraform.io/downloads.html) installed
- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed and logged in (`az login`)
- Sufficient permissions to create resources in your Azure subscription

## Setup Instructions

1. **Navigate to the infra directory:**
   ```sh
   cd infra
   ```

2. **Initialize Terraform:**
   ```sh
   terraform init
   ```

3. **Review and edit variables:**
   - Edit `terraform.tfvars` to set your desired resource group, location, and unique storage account name.

4. **Preview the changes:**
   ```sh
   terraform plan
   ```

5. **Apply the templates to provision resources:**
   ```sh
   terraform apply
   ```
   - Type `yes` when prompted to confirm.

6. **Outputs:**
   - After a successful run, Terraform will output the storage account and Data Factory names.

## Resources Provisioned
- Azure Resource Group
- Azure Storage Account (Data Lake Gen2)
- Azure Storage Container
- Azure Data Factory

## Clean Up
To remove all resources created by these templates:
```sh
terraform destroy
```

---

For more details, see the official Terraform and Azure documentation.
