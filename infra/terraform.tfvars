resource_group_name = "portlake-rg"
location           = "eastus"
storage_account_name = "portlakedatalake${random_integer.suffix.result}"
data_factory_name   = "portlake-adf"
