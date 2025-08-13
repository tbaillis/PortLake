variable "resource_group_name" {
  description = "Name of the resource group."
  type        = string
}

variable "location" {
  description = "Azure region for resources."
  type        = string
  default     = "eastus"
}

variable "storage_account_name" {
  description = "Name of the storage account. Must be globally unique."
  type        = string
}

variable "data_factory_name" {
  description = "Name of the Azure Data Factory instance."
  type        = string
}
